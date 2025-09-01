(async()=>{
  try{
    console.log('-- START SMOKE IMPORTS --');
    const mac = await import('file:///C:/codes/bahis/futbol/js/macsonucu.js');
    console.log('macsonucu exports:', Object.keys(mac));
    if(typeof mac.selfTestMatchResult === 'function'){
      console.log('macsonucu.selfTest ->', mac.selfTestMatchResult());
    }

    const kar = await import('file:///C:/codes/bahis/futbol/js/karsilikligol.js');
    console.log('karsilikligol exports:', Object.keys(kar));
    if(typeof kar.selfTestBTTS === 'function'){
      console.log('karsilikligol.selfTest ->', kar.selfTestBTTS());
    }

    const hand = await import('file:///C:/codes/bahis/futbol/js/handikap.js');
    console.log('handikap exports:', Object.keys(hand));
    if(typeof hand.selfTestHandicap === 'function'){
      console.log('handikap.selfTest ->', hand.selfTestHandicap());
    }

    console.log('-- END SMOKE IMPORTS --');
  }catch(e){
    console.error('IMPORT_ERROR', e && e.stack? e.stack : e);
    process.exitCode = 2;
  }
})();
