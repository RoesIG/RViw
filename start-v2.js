'use strict';
// Una actualización incompleta no debe abrir ni migrar la base.
if(globalThis.rvFocus?.version==='3.3.2'&&globalThis.rvVault?.version==='3.3.2'&&globalThis.rvCoreVersion==='3.3.2'&&globalThis.rvCinema?.version==='3.3.2'&&globalThis.rvMedia?.version==='3.3.2'&&
 globalThis.rvRecognition?.version==='3.2'&&globalThis.rvIdentity?.version==='3.3.2'&&globalThis.rv32Stats&&globalThis.rv32Charts&&globalThis.rv32History&&globalThis.rv32Backup&&globalThis.rv3?.visual===true&&globalThis.rv332Books===true&&globalThis.rv332Backup===true&&typeof rv3!=='undefined'&&typeof rvChronicle!=='undefined'&&typeof rvRepair!=='undefined'&&
 typeof rvCeremony!=='undefined'&&typeof rvVitrine!=='undefined'&&typeof globalThis.rv234Stats?.archive==='function'&&
 typeof globalThis.rvAlbum?.openAlbum==='function'&&typeof globalThis.rvCards?.idle==='function'&&typeof rv233Sound!=='undefined'){
 start();
}else{
 document.getElementById('main').textContent='Faltan archivos de RViw 3.3.2. Comprueba la actualización y recarga la página completa. Tu biblioteca no se ha modificado.';
}
