import os, sys, time, json, threading, hashlib, queue, subprocess, traceback
from datetime import datetime
from typing import List, Dict, Any, Optional

# ---------- AYARLAR ----------
TASKS_PATH = r"C:\codes\bahis\.vscode\tasks.json"
ENV_PATH   = r"C:\codes\bahis\.vscode\.env"
LOG_PATH   = r"C:\codes\logs\vscode-terminal.log"
REPORT     = r"C:\codes\bahis\rapor.txt"
CHECKPOINT = r"C:\codes\bahis\checkpoint.json"

DEFAULT_INTERVAL_MIN = 5        # prompt gönderim aralığı (dk)
DEFAULT_MACRO_MIN    = 5        # makro oynatma aralığı (dk)
DEFAULT_MODEL        = "gpt-4o-mini"

# ---------- BAĞIMLILIK YÖNETİCİSİ ----------
def ensure(pkg: str, import_name: Optional[str]=None):
    im = import_name or pkg
    try:
        __import__(im)
        return
    except Exception:
        print(f"[deps] '{pkg}' kuruluyor...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", pkg], stdout=subprocess.DEVNULL, stderr=subprocess.STDOUT)

# Minimum bağımlılıklar
for pkg, imp in [
    ("openai", "openai"),
    ("pyautogui", "pyautogui"),
    ("pynput", "pynput"),
    ("tk", "tkinter"),  # çoğunlukla gömülü; yoksa hata verebilir
]:
    try:
        ensure(pkg, imp)
    except Exception as e:
        print(f"[deps] Uyarı: {pkg} kurulamadı: {e}")

import pyautogui
pyautogui.FAILSAFE = False

from pynput import mouse, keyboard
try:
    import tkinter as tk
    from tkinter import ttk, messagebox
except Exception as e:
    print("[GUI] Tkinter bulunamadı. Lütfen Python kurulumunuza Tkinter ekleyin.")
    raise

# OpenAI yeni SDK
try:
    from openai import OpenAI
except Exception:
    OpenAI = None

# ---------- ARAÇLAR ----------
def read_env_key(path: str, var: str) -> Optional[str]:
    try:
        with open(path, "r", encoding="utf-8", errors="ignore") as f:
            for line in f:
                line=line.strip()
                if not line or line.startswith("#"):
                    continue
                if "=" in line:
                    k,v = line.split("=",1)
                    if k.strip()==var:
                        return v.strip().strip('"').strip("'")
    except Exception:
        pass
    return None

def init_openai() -> Optional[Any]:
    if OpenAI is None:
        print("[openai] SDK yok.")
        return None
    key = read_env_key(ENV_PATH, "CHATGPT_API_KEY")
    if not key:
        print(f"[openai] .env içinde CHATGPT_API_KEY bulunamadı: {ENV_PATH}")
        return None
    os.environ["OPENAI_API_KEY"] = key
    try:
        client = OpenAI()
        print("[openai] Bağlantı hazır.")
        return client
    except Exception as e:
        print("[openai] Hata:", e)
        return None

def safe_load_json(path: str) -> Optional[Dict[str, Any]]:
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        print(f"[json] Yüklenemedi {path}: {e}")
        return None

def write_json(path: str, data: Any):
    try:
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
    except Exception as e:
        print(f"[json] Yazılamadı {path}: {e}")

def sha(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()

# ---------- GÖREV/PROMPT YÖNETİMİ ----------
class TaskItem:
    def __init__(self, idx:int, raw:Dict[str,Any]):
        self.idx = idx
        self.raw = raw
        self.status = "pending"  # pending | running | done | error | skipped
        self.last_error = ""
        self.prompt = self.extract_prompt(raw)
        self.title  = str(raw.get("label") or raw.get("detail") or f"Task#{idx}")

    @staticmethod
    def extract_prompt(raw: Dict[str, Any]) -> str:
        # Tercih sırası: prompt > detail > label > command/args
        if "prompt" in raw and isinstance(raw["prompt"], str) and raw["prompt"].strip():
            return raw["prompt"].strip()
        if "detail" in raw and isinstance(raw["detail"], str) and raw["detail"].strip():
            return raw["detail"].strip()
        if "label" in raw and isinstance(raw["label"], str) and raw["label"].strip():
            return raw["label"].strip()
        # command + args'tan prompt üret
        cmd = raw.get("command")
        args = raw.get("args")
        arg_str = ""
        if isinstance(args, list):
            arg_str = " ".join(str(x) for x in args)
        elif isinstance(args, str):
            arg_str = args
        if cmd or arg_str:
            return f"Run command:\n{cmd or ''} {arg_str}".strip()
        return "NO_PROMPT"

class PromptManager:
    def __init__(self):
        self.tasks: List[TaskItem] = []
        self.idx = 0
        self.last_hash = None
        self.load_tasks()
        self.load_checkpoint()

    def load_tasks(self):
        data = safe_load_json(TASKS_PATH) or {}
        raw_tasks = data.get("tasks") or []
        self.tasks = [TaskItem(i, t) for i,t in enumerate(raw_tasks)]
        print(f"[tasks] {len(self.tasks)} görev yüklendi.")

    def load_checkpoint(self):
        cp = safe_load_json(CHECKPOINT) or {}
        self.idx = int(cp.get("idx", 0))
        self.last_hash = cp.get("last_hash")
        # önceki durumları yüklemek isterseniz:
        prev = cp.get("statuses")
        if prev and len(prev)==len(self.tasks):
            for i,st in enumerate(prev):
                self.tasks[i].status = st
        print(f"[checkpoint] idx={self.idx} last_hash={self.last_hash}")

    def save_checkpoint(self):
        write_json(CHECKPOINT, {
            "idx": self.idx,
            "last_hash": self.last_hash,
            "statuses": [t.status for t in self.tasks],
            "time": datetime.now().isoformat()
        })

    def next_task(self) -> Optional[TaskItem]:
        # sıradaki pending'i bul
        for j in range(self.idx, len(self.tasks)):
            if self.tasks[j].status in ("pending","error","skipped"):
                self.idx = j
                return self.tasks[j]
        return None

# ---------- TERMINAL LOG İZLEYİCİ ----------
class TerminalWatcher(threading.Thread):
    def __init__(self, stop_event: threading.Event, patterns=None):
        super().__init__(daemon=True)
        self.stop_event = stop_event
        self.patterns = patterns or ["continue", "proceed", "y/n", "[y/n]", "[Y/n]", "allow", "accept"]
        self.last_size = 0

    def run(self):
        print("[term] watcher başladı.")
        while not self.stop_event.is_set():
            try:
                if not os.path.exists(LOG_PATH):
                    time.sleep(1.0)
                    continue
                size = os.path.getsize(LOG_PATH)
                if size < self.last_size:
                    self.last_size = 0
                if size > self.last_size:
                    with open(LOG_PATH, "r", encoding="utf-8", errors="ignore") as f:
                        f.seek(self.last_size)
                        chunk = f.read()
                        self.last_size = size
                        low = chunk.lower()
                        if any(p in low for p in self.patterns):
                            print("[term] onay kalıbı görüldü → 'y' ENTER gönderiliyor.")
                            try:
                                pyautogui.typewrite("y")
                                pyautogui.press("enter")
                            except Exception as e:
                                print("[term] yazma hatası:", e)
                time.sleep(0.7)
            except Exception as e:
                print("[term] hata:", e)
                time.sleep(1.0)

# ---------- MAKRO (KAYIT + OYNATIM) ----------
class MacroManager:
    def __init__(self):
        self.recording = False
        self.events: List[Dict[str,Any]] = []
        self.start_time = 0.0
        self.k_listener = None
        self.m_listener = None

    def start_record(self):
        if self.recording: return
        self.events = []
        self.start_time = time.time()
        self.recording = True

        def on_click(x, y, button, pressed):
            if not self.recording: return
            self.events.append({
                "t": time.time() - self.start_time,
                "type": "mouse",
                "action": "down" if pressed else "up",
                "x": x, "y": y, "button": str(button)
            })
        def on_scroll(x, y, dx, dy):
            if not self.recording: return
            self.events.append({
                "t": time.time() - self.start_time,
                "type": "scroll",
                "dx": dx, "dy": dy
            })

        def on_press(key):
            if not self.recording: return
            try: k = key.char
            except: k = str(key)
            self.events.append({
                "t": time.time() - self.start_time,
                "type": "key",
                "action": "down",
                "key": k
            })
        def on_release(key):
            if not self.recording: return
            try: k = key.char
            except: k = str(key)
            self.events.append({
                "t": time.time() - self.start_time,
                "type": "key",
                "action": "up",
                "key": k
            })

        self.k_listener = keyboard.Listener(on_press=on_press, on_release=on_release)
        self.m_listener = mouse.Listener(on_click=on_click, on_scroll=on_scroll)
        self.k_listener.start()
        self.m_listener.start()
        print("[macro] kayıt başladı.")

    def stop_record(self):
        if not self.recording: return
        self.recording = False
        if self.k_listener: self.k_listener.stop()
        if self.m_listener: self.m_listener.stop()
        print(f"[macro] kayıt durdu. {len(self.events)} olay yakalandı.")

    def play(self):
        if not self.events:
            print("[macro] oynatacak kayıt yok.")
            return
        t0 = time.time()
        for ev in self.events:
            dt = ev["t"] - (time.time() - t0)
            if dt > 0: time.sleep(dt)
            if ev["type"] == "mouse":
                x,y = ev["x"], ev["y"]
                if ev["action"] == "down":
                    pyautogui.mouseDown(x=x, y=y)
                else:
                    pyautogui.mouseUp(x=x, y=y)
            elif ev["type"] == "scroll":
                pyautogui.scroll(ev.get("dy",0))
            elif ev["type"] == "key":
                k = ev["key"]
                # Örn. 'Key.ctrl' gibi isimler gelebilir
                if ev["action"] == "down":
                    try: pyautogui.keyDown(k)
                    except:
                        try: pyautogui.press(k)
                        except: pass
                else:
                    try: pyautogui.keyUp(k)
                    except: pass
        print("[macro] oynatma bitti.")

# ---------- GPT GÖNDERİCİ ----------
class GptWorker(threading.Thread):
    def __init__(self, pm: PromptManager, ui_queue: queue.Queue, stop_event: threading.Event):
        super().__init__(daemon=True)
        self.pm = pm
        self.uiq = ui_queue
        self.stop_event = stop_event
        self.interval_min = DEFAULT_INTERVAL_MIN
        self.skip_duplicates = True
        self.model = DEFAULT_MODEL
        self.client = init_openai()

    def send_prompt(self, text: str) -> str:
        if not self.client:
            return "[openai] client yok — .env anahtarını kontrol edin."
        system_prompt = (
            "You are an AGENT MANAGER.\n"
            "You act on behalf of the user to manage the project.\n"
            "Project path: C:\\codes\\bahis\\.vscode\n"
        )
        try:
            resp = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role":"system", "content": system_prompt},
                    {"role":"user", "content": text}
                ],
                temperature=0.2,
            )
            return (resp.choices[0].message.content or "").strip()
        except Exception as e:
            return f"[openai] hata: {e}"

    def run(self):
        print("[gpt] worker başladı.")
        while not self.stop_event.is_set():
            task = self.pm.next_task()
            if not task:
                self.uiq.put(("status","Tüm görevler tamamlandı."))
                break
            task.status = "running"
            self.uiq.put(("update_task", task.idx, task.status))
            prompt_text = task.prompt

            # duplicate koruması (art arda aynıysa atla)
            h = sha(prompt_text)
            if self.skip_duplicates and self.pm.last_hash == h:
                task.status = "skipped"
                self.pm.last_hash = h
                self.pm.idx += 1
                self.pm.save_checkpoint()
                self.uiq.put(("update_task", task.idx, task.status))
                self.uiq.put(("log", f"[skip] aynı prompt tekrarlandı, API atlandı. idx={task.idx}"))
            else:
                ans = self.send_prompt(prompt_text)
                self.pm.last_hash = h
                if ans.startswith("[openai] hata"):
                    task.status = "error"
                    task.last_error = ans
                    self.uiq.put(("error", ans))
                else:
                    task.status = "done"
                    self.uiq.put(("answer", task.idx, prompt_text, ans))
                self.pm.idx += 1
                self.pm.save_checkpoint()
                self.uiq.put(("update_task", task.idx, task.status))

            # bekleme
            for _ in range(int(self.interval_min*60)):
                if self.stop_event.is_set(): break
                time.sleep(1)

# ---------- MAKRO PLANLAYICI ----------
class MacroWorker(threading.Thread):
    def __init__(self, mm: MacroManager, stop_event: threading.Event, uiq: queue.Queue):
        super().__init__(daemon=True)
        self.mm = mm
        self.stop_event = stop_event
        self.uiq = uiq
        self.interval_min = DEFAULT_MACRO_MIN
        self.enabled = False

    def run(self):
        print("[macro] worker başladı.")
        last = 0.0
        while not self.stop_event.is_set():
            if self.enabled and self.mm.events:
                now = time.time()
                if now - last >= self.interval_min*60:
                    self.uiq.put(("log","[macro] planlı oynatma başlıyor."))
                    try:
                        self.mm.play()
                    except Exception as e:
                        self.uiq.put(("error", f"[macro] oynatma hatası: {e}"))
                    last = now
            time.sleep(1.0)

# ---------- GUI ----------
class App(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("NİSOS Prompt Yürütücü — Otomatik Görev Yönetimi")
        self.geometry("1100x700")
        self.pm = PromptManager()
        self.mm = MacroManager()
        self.uiq = queue.Queue()
        self.stop_event = threading.Event()

        # ÜST KONTROLLER
        top = tk.Frame(self); top.pack(fill="x", padx=8, pady=6)
        tk.Label(top, text="Model:").pack(side="left")
        self.model_var = tk.StringVar(value=DEFAULT_MODEL)
        ttk.Combobox(top, textvariable=self.model_var, values=[
            "gpt-4o-mini","gpt-4o","gpt-3.5-turbo"
        ], width=15).pack(side="left", padx=6)

        tk.Label(top, text="Gönderim aralığı (dk):").pack(side="left", padx=(12,4))
        self.interval_var = tk.IntVar(value=DEFAULT_INTERVAL_MIN)
        tk.Spinbox(top, from_=1, to=60, textvariable=self.interval_var, width=5).pack(side="left")

        self.skip_var = tk.BooleanVar(value=True)
        tk.Checkbutton(top, text="Aynı promptu atla", variable=self.skip_var).pack(side="left", padx=10)

        self.btn_start = tk.Button(top, text="Başlat", command=self.start_all); self.btn_start.pack(side="left", padx=6)
        self.btn_stop  = tk.Button(top, text="Durdur", command=self.stop_all, state="disabled"); self.btn_stop.pack(side="left", padx=6)

        # MAKRO KISMI
        macro = tk.Frame(self); macro.pack(fill="x", padx=8, pady=6)
        self.btn_rec = tk.Button(macro, text="Makro Kaydı Başlat", command=self.start_rec)
        self.btn_rec.pack(side="left", padx=4)
        self.btn_rec_stop = tk.Button(macro, text="Kaydı Bitir", command=self.stop_rec, state="disabled")
        self.btn_rec_stop.pack(side="left", padx=4)
        self.btn_play = tk.Button(macro, text="Makroyu Hemen Oynat", command=self.play_now, state="disabled")
        self.btn_play.pack(side="left", padx=4)

        tk.Label(macro, text="Makro aralığı (dk):").pack(side="left", padx=(12,4))
        self.macro_int_var = tk.IntVar(value=DEFAULT_MACRO_MIN)
        tk.Spinbox(macro, from_=1, to=60, textvariable=self.macro_int_var, width=5).pack(side="left")

        self.macro_enable_var = tk.BooleanVar(value=False)
        tk.Checkbutton(macro, text="Planlı makro oynatmayı aç", variable=self.macro_enable_var, command=self.toggle_macro).pack(side="left", padx=10)

        # GÖREV TABLOSU
        mid = tk.Frame(self); mid.pack(fill="both", expand=True, padx=8, pady=6)
        self.tree = ttk.Treeview(mid, columns=("idx","title","status"), show="headings")
        self.tree.heading("idx", text="#")
        self.tree.heading("title", text="Görev/Prompt Özeti")
        self.tree.heading("status", text="Durum")
        self.tree.column("idx", width=40, anchor="center")
        self.tree.column("title", width=620)
        self.tree.column("status", width=120, anchor="center")
        self.tree.pack(side="left", fill="both", expand=True)
        sb = ttk.Scrollbar(mid, orient="vertical", command=self.tree.yview); sb.pack(side="left", fill="y")
        self.tree.configure(yscrollcommand=sb.set)

        for t in self.pm.tasks:
            self.tree.insert("", "end", iid=str(t.idx), values=(t.idx, t.title, t.status))

        # SAĞ PANEL — Son Prompt & Cevap
        right = tk.Frame(self); right.pack(fill="both", expand=False, padx=8, pady=6)
        tk.Label(right, text="Son Prompt:").pack(anchor="w")
        self.txt_prompt = tk.Text(right, height=6); self.txt_prompt.pack(fill="x")
        tk.Label(right, text="Cevap:").pack(anchor="w")
        self.txt_answer = tk.Text(right, height=10); self.txt_answer.pack(fill="x")
        tk.Label(right, text="Log:").pack(anchor="w")
        self.txt_log = tk.Text(right, height=10); self.txt_log.pack(fill="both", expand=True)

        # ALT — İlerleme
        bottom = tk.Frame(self); bottom.pack(fill="x", padx=8, pady=6)
        self.pb = ttk.Progressbar(bottom, maximum=max(1,len(self.pm.tasks))); self.pb.pack(fill="x")
        self.status_var = tk.StringVar(value="Hazır.")
        tk.Label(bottom, textvariable=self.status_var).pack(anchor="w")

        # Worker placeholders
        self.gptw: Optional[GptWorker] = None
        self.macw: Optional[MacroWorker] = None

        self.after(200, self.pump_ui)

    # --- GUI yardımcıları ---
    def log(self, msg: str):
        ts = datetime.now().strftime("%H:%M:%S")
        self.txt_log.insert("end", f"[{ts}] {msg}\n")
        self.txt_log.see("end")

    def update_task_row(self, idx:int, status:str):
        try:
            vals = list(self.tree.item(str(idx),"values"))
            vals[2] = status
            self.tree.item(str(idx), values=vals)
        except Exception:
            pass
        # progress
        done = sum(1 for t in self.pm.tasks if t.status=="done")
        self.pb["value"] = done

    def pump_ui(self):
        while True:
            try:
                item = self.uiq.get_nowait()
            except queue.Empty:
                break
            if not item: continue
            kind = item[0]
            if kind=="update_task":
                _, idx, st = item
                self.update_task_row(idx, st)
            elif kind=="answer":
                _, idx, pr, ans = item
                self.txt_prompt.delete("1.0","end"); self.txt_prompt.insert("end", pr)
                self.txt_answer.delete("1.0","end"); self.txt_answer.insert("end", ans)
                self.log(f"[gpt] idx={idx} gönderildi, cevap alındı.")
            elif kind=="log":
                _, msg = item
                self.log(msg)
            elif kind=="error":
                _, msg = item
                self.log(msg)
            elif kind=="status":
                _, msg = item
                self.status_var.set(msg)
        self.after(300, self.pump_ui)

    # --- Kontroller ---
    def start_all(self):
        if self.gptw is not None:
            return
        self.status_var.set("Çalışıyor...")
        self.btn_start.configure(state="disabled")
        self.btn_stop.configure(state="normal")

        self.gptw = GptWorker(self.pm, self.uiq, self.stop_event)
        self.gptw.interval_min = int(self.interval_var.get())
        self.gptw.skip_duplicates = bool(self.skip_var.get())
        self.gptw.model = self.model_var.get()
        self.gptw.start()

        self.macw = MacroWorker(self.mm, self.stop_event, self.uiq)
        self.macw.interval_min = int(self.macro_int_var.get())
        self.macw.enabled = bool(self.macro_enable_var.get())
        self.macw.start()

        # terminal watcher
        self.term_stop = threading.Event()
        self.termw = TerminalWatcher(self.term_stop)
        self.termw.start()
        self.log("Başlatıldı.")

    def stop_all(self):
        if self.gptw:
            self.stop_event.set()
        if hasattr(self, "term_stop"):
            self.term_stop.set()
        self.gptw = None
        self.btn_start.configure(state="normal")
        self.btn_stop.configure(state="disabled")
        self.status_var.set("Durduruldu.")
        self.log("Durduruldu.")

    def toggle_macro(self):
        if self.macw:
            self.macw.enabled = bool(self.macro_enable_var.get())
            self.macw.interval_min = int(self.macro_int_var.get())

    def start_rec(self):
        self.mm.start_record()
        self.btn_rec.configure(state="disabled")
        self.btn_rec_stop.configure(state="normal")

    def stop_rec(self):
        self.mm.stop_record()
        self.btn_rec.configure(state="normal")
        self.btn_rec_stop.configure(state="disabled")
        self.btn_play.configure(state="normal")
        self.log(f"Makro kaydedildi. Olay sayısı: {len(self.mm.events)}")

    def play_now(self):
        try:
            self.mm.play()
        except Exception as e:
            self.log(f"[macro] oynatma hatası: {e}")

# __iter: 2025-08-31-10:40
# __edited_by: iter-batch-43

def main():
    try:
        os.makedirs(os.path.dirname(REPORT), exist_ok=True)
        if not os.path.exists(LOG_PATH):
            os.makedirs(os.path.dirname(LOG_PATH), exist_ok=True)
            with open(LOG_PATH, "a", encoding="utf-8"): pass
    except Exception:
        pass

    app = App()
    app.mainloop()

if __name__ == "__main__":
    main()


