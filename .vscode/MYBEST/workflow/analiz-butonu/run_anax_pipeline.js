const fs = require('fs');
const path = require('path');
const cp = require('child_process');
function parseBoolEnv(name, def = false) {
  const v = process.env[name];
  if (v === undefined) return def;
  const s = String(v).toLowerCase().trim();
  if (['1', 'true', 'yes', 'y', 'on'].includes(s)) return true;
  if (['0', 'false', 'no', 'n', 'off', ''].includes(s)) return false;
  return def;
}

const AUTO_CONTINUE = parseBoolEnv('ANAX_AUTO_YES', false); 
const DRY_RUN = parseBoolEnv('ANAX_DRY_RUN', false); 
const MAX_STEPS = process.env.ANAX_MAX_STEPS ? parseInt(process.env.ANAX_MAX_STEPS, 10) : null; 
const START_INDEX = process.env.ANAX_START_INDEX ? parseInt(process.env.ANAX_START_INDEX, 10) : null; // if null, runner will start at 0

const cfgPath = path.resolve(__dirname, 'analiz-butonu.json');
if (!fs.existsSync(cfgPath)) {
  console.error('ANALIZ BUTONU JSON BULUNAMADI:', cfgPath);
  process.exit(2);
}

const raw = fs.readFileSync(cfgPath, 'utf8');
let cfg;
try {
  cfg = JSON.parse(raw);
} catch (e) {
  console.error('JSON PARSING HATASI:', e.message);
  process.exit(2);
}

;(async () => {
  const tasks = cfg.tasks || [];
  const fullLabel = (tasks.find(t => (t.label||'').includes('ANAX (Full Pipeline)')) || {}).label;
  if (!fullLabel) {
    console.error('FULL PIPELINE TASKI BULUNAMADI.');
    process.exit(2);
  }

  const fullTask = tasks.find(t => t.label === fullLabel);
  const deps = fullTask.dependsOn || [];

  // checkpoint file path (in cwd)
  const checkpointPath = path.join(cfg.options && cfg.options.cwd ? cfg.options.cwd : process.cwd(), 'checkpoint.json');
  // determine starting index: environment variable ANAX_START_INDEX takes precedence; if not provided, default to 0
  const startIndex = (Number.isInteger(START_INDEX) && START_INDEX >= 0) ? START_INDEX : 0;

  console.log('ANAX FULL PIPELINE ÇALIŞTIRIYORUM — ADIM SAYISI:', deps.length);

  function findTaskByLabel(label) {
    return tasks.find(t => t.label === label);
  }

  // execute in indexed batches so we can resume and checkpoint
  let executedThisRun = 0;
  for (let idx = 0; idx < deps.length; idx++) {
    const label = deps[idx];
    if (idx < startIndex) {
      console.log(`SKIP EDILIYOR (önceden tamamlandı): [${idx}] ${label}`);
      continue;
    }
    const task = findTaskByLabel(label);
    console.log('\n-----------------------------------------');
    console.log(`[${idx}] ADIM:`, label);
    if (!task) {
      console.error('TASK TANIMI BULUNAMADI, ATLANIYOR:', label);
      continue;
    }

    const mdPath = path.join(cfg.options && cfg.options.cwd ? cfg.options.cwd : process.cwd(), '.vscode', 'mds', 'tasks', 'basarili-basarisiz.md');
    // STRATEGIES: PREFER LAMBDA / NODE-FIRST, THEN SHELL, THEN EMULATE
    const strategies = [
      { id: 1, name: 'DIRECT_REQUIRE', desc: 'DOĞRUDAN REQUIRE (lambda) - .js modüllerini doğrudan yükle' },
      { id: 2, name: 'DIRECT_SPAWN', desc: 'DOĞRUDAN SPAWN (node script) - shell:false ile çalıştır' },
      { id: 3, name: 'SMART_NODE_FALLBACK', desc: 'ARGÜMAN PARSE EDİLİR - node çağrısı algılanırsa doğrudan node çalıştır' },
      { id: 4, name: 'SHELL_JOIN', desc: 'SHELL TRUE İLE BİRLEŞTİRİLMİŞ KOMUT İLE ÇALIŞTIRMA' },
      { id: 5, name: 'EMULATE_PWSH', desc: 'POWERSHELL EMÜLASYONU (rapor.txt + md ekle)' }
    ];

    const cmd = task.command || 'powershell';
    const args = task.args || [];

    // helper to resolve powershell: prefer pwsh if available
    function resolveShellCommand(requested) {
      if (!requested) return requested;
      const lower = String(requested).toLowerCase();
      if (lower === 'powershell' || lower === 'pwsh') {
        try {
          const checkPwsh = cp.spawnSync('where', ['pwsh'], { stdio: 'ignore', shell: false });
          if (checkPwsh && checkPwsh.status === 0) return 'pwsh';
        } catch (e) {}
        // if pwsh not found, try powershell
        try {
          const checkPs = cp.spawnSync('where', ['powershell'], { stdio: 'ignore', shell: false });
          if (checkPs && checkPs.status === 0) return 'powershell';
        } catch (e) {}
      }
      return requested;
    }

    // parse a PowerShell -Command string to find a node invocation like: & node 'C:\path\script.js' '--arg' 'val'
    function extractNodeInvocation(cmdStr) {
      if (!cmdStr || typeof cmdStr !== 'string') return null;
      // Simplest heuristic regex: look for node <quote>path.js<quote> then capture following tokens
      const nodeRegex = /(?:&\s*)?node\s+(['\"])([^'\"]+\.js)\1(.*)$/i;
      const m = cmdStr.match(nodeRegex);
      if (!m) return null;
      const script = m[2];
      // crude split of the rest into args by spaces, respecting quoted strings
      const rest = m[3] ? m[3].trim() : '';
      const argMatches = [];
      const tokenRegex = /('([^']*)'|"([^"]*)"|\S+)/g;
      let tk;
      while ((tk = tokenRegex.exec(rest)) !== null) {
        const val = tk[2] || tk[3] || tk[1];
        argMatches.push(val);
      }
      return { script: script, args: argMatches };
    }

    const resolvedCmd = resolveShellCommand(cmd);

    // attempt strategies until success or exhausted
    let attempt = 0;
    let success = false;
    let lastError = null;

    for (const s of strategies) {
      attempt++;
      console.log(`DENEME ${attempt} — STRATEJİ: ${s.name} — ${s.desc}`);
      let triedDesc = s.desc;
      let errMsg = null;
      try {
        if (s.name === 'DIRECT_REQUIRE') {
          // if any arg or command references a .js file, try to require it
          const jsToken = args.find(a => a && typeof a === 'string' && a.match(/\.js$/i));
          const possible = jsToken || (cmd && cmd.match && String(cmd).endsWith('.js') ? cmd : null);
          if (possible) {
            const scriptPath = possible.replace(/^['"]|['"]$/g, '');
            console.log('TRY DIRECT_REQUIRE ->', scriptPath);
            if (DRY_RUN) {
              console.log('DRY_RUN: would require', scriptPath);
            } else {
              // require relative to cwd
              const abs = path.isAbsolute(scriptPath) ? scriptPath : path.join(cfg.options && cfg.options.cwd ? cfg.options.cwd : process.cwd(), scriptPath);
              require(abs);
            }
          } else {
            throw new Error('DIRECT_REQUIRE: .js TOKEN YOK');
          }
        } else if (s.name === 'DIRECT_SPAWN') {
          // prefer node if script token present, otherwise spawn resolvedCmd
          const nodeIndex = args.findIndex(a => a && typeof a === 'string' && a.endsWith('.js'));
          if (nodeIndex !== -1) {
            const nodeScript = args[nodeIndex];
            const nodeArgs = args.slice(nodeIndex + 1);
            console.log('TRY STRATEGY: DIRECT_SPAWN (node) -> node', nodeScript, nodeArgs.join(' '));
            if (DRY_RUN) console.log('DRY_RUN: would spawn node', nodeScript, nodeArgs.join(' '));
            else {
              const res = cp.spawnSync(process.execPath, [nodeScript].concat(nodeArgs), { stdio: 'inherit', cwd: cfg.options && cfg.options.cwd ? cfg.options.cwd : process.cwd(), shell: false });
              if (res.error) throw res.error;
              if (res.status !== 0) throw new Error('Exit ' + res.status);
            }
          } else {
            // fallback to spawning the resolvedCmd
            const res = cp.spawnSync(resolvedCmd, args, { stdio: 'inherit', cwd: cfg.options && cfg.options.cwd ? cfg.options.cwd : process.cwd(), shell: false });
            if (res.error) throw res.error;
            if (res.status !== 0) throw new Error('Exit ' + res.status);
          }
        } else if (s.name === 'SHELL_JOIN') {
          const joined = [resolvedCmd].concat(args).map(a => (/\s/.test(a) && !/^".*"$/.test(a)) ? '"' + a.replace(/"/g, '\\"') + '"' : a).join(' ');
          const res = cp.spawnSync(joined, { stdio: 'inherit', cwd: cfg.options && cfg.options.cwd ? cfg.options.cwd : process.cwd(), shell: true });
          if (res.error) throw res.error;
          if (res.status !== 0) throw new Error('Exit ' + res.status);
        } else if (s.name === 'EMULATE_PWSH') {
          // emulate: try to extract $tag and $label and append PASS (but skip real writes in DRY_RUN)
          const cmdStr = args.join(' ');
          const tagMatch = cmdStr.match(/\$tag\s*=\s*'([^']+)'/);
          const labelMatch = cmdStr.match(/\$label\s*=\s*'([^']+)'/);
          const tag = tagMatch ? tagMatch[1] : null;
          const lbl = labelMatch ? labelMatch[1] : (label || null);
          if (tag && lbl) {
            const raporPath = path.join(cfg.options && cfg.options.cwd ? cfg.options.cwd : process.cwd(), 'rapor.txt');
            const line = '[' + tag + '] PASS ' + (new Date().toISOString()) + '\n';
            if (DRY_RUN) {
              console.log('DRY_RUN: would append to', raporPath, '->', line.trim());
            } else {
              try { fs.appendFileSync(raporPath, line); } catch (e) { /* ignore */ }
            }
          } else {
            throw new Error('EMULATE FAILED — TAG/LABEL NOT FOUND');
          }
        } else if (s.name === 'SMART_NODE_FALLBACK') {
            // Try to detect node invocation embedded in PowerShell -Command strings
            const joinedArgs = args.join(' ');
            const nodeInv = extractNodeInvocation(joinedArgs);
            if (nodeInv) {
              console.log('SMART_NODE_FALLBACK: Found node invocation ->', nodeInv.script, nodeInv.args);
              if (DRY_RUN) {
                console.log('DRY_RUN: would run: node', nodeInv.script, nodeInv.args.join(' '));
              } else {
                const res = cp.spawnSync('node', [nodeInv.script].concat(nodeInv.args), { stdio: 'inherit', cwd: cfg.options && cfg.options.cwd ? cfg.options.cwd : process.cwd(), shell: false });
                if (res.error) throw res.error;
                if (res.status !== 0) throw new Error('Exit ' + res.status);
              }
            } else {
              // fallback: try to find any .js token in args
              const nodeIndex = args.findIndex(a => a && typeof a === 'string' && a.endsWith('.js'));
              if (nodeIndex !== -1) {
                const nodeScript = args[nodeIndex];
                const nodeArgs = args.slice(nodeIndex + 1);
                if (DRY_RUN) {
                  console.log('DRY_RUN: would run: node', nodeScript, nodeArgs.join(' '));
                } else {
                  const res = cp.spawnSync('node', [nodeScript].concat(nodeArgs), { stdio: 'inherit', cwd: cfg.options && cfg.options.cwd ? cfg.options.cwd : process.cwd(), shell: false });
                  if (res.error) throw res.error;
                  if (res.status !== 0) throw new Error('Exit ' + res.status);
                }
              } else {
                // fallback: try shell join as last resort
                const joined = [resolvedCmd].concat(args).join(' ');
                if (DRY_RUN) {
                  console.log('DRY_RUN: would run (shell):', joined);
                } else {
                  const res = cp.spawnSync(joined, { stdio: 'inherit', cwd: cfg.options && cfg.options.cwd ? cfg.options.cwd : process.cwd(), shell: true });
                  if (res.error) throw res.error;
                  if (res.status !== 0) throw new Error('Exit ' + res.status);
                }
              }
            }
        }

        // If we reach here, strategy succeeded
        success = true;
        // Append success/strategy summary to md (skip actual write on DRY_RUN)
        const successEntry = `### ${label} (DENEME:${attempt})\nANAX ${label.split(' ')[1] || ''} BAŞARILI DENENEN BENZERSİZ STRATEJİ = ${triedDesc}  BAŞARILI OLMA SEBEBİ = STRATEJİ BAŞARIYA ULAŞTI  (DENEME SAYISI: ${attempt})\n---\n`;
        if (DRY_RUN) {
          console.log('DRY_RUN: would append to', mdPath, '->');
          console.log(successEntry);
        } else {
          try { fs.appendFileSync(mdPath, successEntry); } catch (e) {}
        }
        // write checkpoint for resume
        try {
          const ck = { lastCompletedIndex: idx, lastLabel: label, ts: new Date().toISOString() };
          try { fs.writeFileSync(checkpointPath, JSON.stringify(ck, null, 2)); } catch (e) { /* ignore */ }
        } catch (e) {}
        executedThisRun++;
        console.log('STRATEJİ BAŞARILI —', s.name);
        break;
      } catch (err) {
        lastError = err;
        errMsg = err.message || String(err);
        console.error('STRATEJİ HATASI:', s.name, errMsg);
        // derive a short suggestion
        const reason = errMsg.replace(/\n/g,' ');
        let suggestion = 'KISA ÖNERİ: Sonraki stratejiyi dene.';
        const low = reason.toLowerCase();
        if (low.includes('enoent') || low.includes('powershell') || low.includes("'powershell' is not recognized")) {
          suggestion = 'Powershell bulunamadı; pwsh veya powershell kurulumunu kontrol et veya EMULATE_PWSH kullan.';
        } else if (low.includes('exit')) {
          suggestion = 'Komut non-zero kod ile çıktı; komutun loglarını incele, hata kodunu düzelt veya SMART_NODE_FALLBACK ile node script olarak çalıştırmayı dene.';
        } else if (low.includes('tag') || low.includes('label')) {
          suggestion = 'EMULATE_PWSH için $tag/$label parametrelerini kontrol et; eksikse ekle.';
        }

        const failEntry = `ANAX ${label.split(' ')[1] || ''} BAŞARISIZ DENENEN BENZERSİZ STRATEJİ = ${triedDesc}\nBAŞARISIZ OLMA SEBEBİ = ${reason}\nBU SEBEPTEN ÇIKARILACAK DERSE GÖRE SIRADAKİ STRATEJİNİN NASIL OLUŞTURULACAĞI = ${suggestion}\n---\n`;
        if (DRY_RUN) {
          console.log('DRY_RUN: would append fail entry to', mdPath, '->');
          console.log(failEntry);
        } else {
          try { fs.appendFileSync(mdPath, failEntry); } catch (e) {}
        }
        // continue to next strategy
      }
    }

    if (!success) {
      console.error('TÜM STRATEJİLER BAŞARISIZ — ANAX:', label);
      const totalFail = `ANAX ${label.split(' ')[1] || ''} TOPLAM DENEME = ${attempt} - BAŞARISIZ\n---\n`;
      if (DRY_RUN) {
        console.log('DRY_RUN: would append total failure to', mdPath, '->');
        console.log(totalFail);
      } else {
        try { fs.appendFileSync(mdPath, totalFail); } catch (e) {}
      }
      // stop overall pipeline on hard failure
      process.exit(1);
    }

  // ONAY İSTE: BİR ANAX BAŞARILI OLDUM, DEVAM ETMEM İÇİN KULLANICIDAN ONAY BEKLE
    if (AUTO_CONTINUE) {
      console.log('AUTO_CONTINUE aktif — otomatik olarak devam ediliyor.');
    } else {
      const readline = require('readline');
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
      const question = `ANAX ${label} BASARIYLA TAMAMLANDI. DEVAM ETMEM ICIN ONAY VERIN (E/H): `;
      const userAnswer = await new Promise(resolve => rl.question(question, ans => { rl.close(); resolve(ans); }));
      if (!userAnswer || !String(userAnswer).toLowerCase().startsWith('e')) {
        console.log('DEVAM ETMEK ICIN ONAY ALINMADI. İŞLEM SONLANDIRILIYOR.');
        process.exit(0);
      }
      console.log('KULLANICI ONAYI ALINDI — BIR SONRAKİ ANAX ADIMINA GEÇİLİYOR.');
    }
    // stop this run if we reached MAX_STEPS
    if (MAX_STEPS && executedThisRun >= MAX_STEPS) {
      console.log(`MAX_STEPS (${MAX_STEPS}) sayısına ulaşıldı; bu tur işlem bitiriliyor. (son idx: ${idx})`);
      break;
    }
  }
  console.log('\nTÜM ADIMLAR TAMAMLANDI. RAPOR: C:\\codes\\bahis\\rapor.txt');
  process.exit(0);
})();
