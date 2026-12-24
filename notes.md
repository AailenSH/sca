17/12
    filter :
     Recorre los arrays y devuelve 1 array nuevo solo con los que cumplen con la condición. no modifica el array original.

    closest :
     En el dom arranca desde donde se hizo click y sube hacía los contenedores hasta encontrar el primero que coincida con el selector que pasamos, si no hay ninguno devuelve null
     
    dataset:
     Un objeto q expone en javascript todos los atributos personalizados data- que ponemos en una etiqueta  html y siempre devuelve como texto/string 
    
    lista.length:
     Es una propiedad de los arrays que devuelve cuántos elementos tiene lista en ese momento (si está vacía, vale 0).

24/12

    async: 
     marca una función como asíncrona. Le avisa a JavaScript que adentro va a haber operaciones que tardan (como pedir un archivo o parsearlo) y permite usar await ahí dentro. Siempre devuelve una Promise (una promesa de resultado futuro).

    fetch:
     pide un recurso/archivo por red o servidor (como `productos.json`) y devuelve una promesa con la respuesta.

    await:
     pausa-espera la ejecución de esa función (sin congelar toda la página) hasta que se resuelva la promise que tiene al lado. Si no lo ponemos en fetch(...), respuesta sería una promesa sin resolver

    .json():
     es un método de la respuesta (respuesta) que lee el cuerpo y lo convierte de texto JSON a un array/objeto real de JavaScript. También es asíncrono, por eso lleva await.