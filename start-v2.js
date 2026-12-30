'use strict';
// Una actualización incompleta no debe abrir ni migrar la base.
if(globalThis.rvCoreVersion==='3.0'&&typeof rv3!=='undefined'&&typeof rvChronicle!=='undefined'&&typeof rvRepair!=='undefined'&&
 typeof rvCeremony!=='undefined'&&typeof rvVitrine!=='undefined'&&typeof globalThis.rv234Stats?.archive==='function'&&
 typeof globalThis.rvAlbum?.openAlbum==='function'&&typeof globalThis.rvCards?.idle==='function'&&typeof rv233Sound!=='undefined'){
 start();
}else{
 document.getElementById('main').textContent='Faltan archivos de RViw 3.0. Comprueba la actualización y recarga la página completa. Tu biblioteca no se ha modificado.';
}
