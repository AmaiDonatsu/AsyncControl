# Tools
## Triggers

La funcionalidad de **trigger** tiene el objetivo de que el usuario pueda dejar una tarea encargada y que se active cuando suceda algo en el entorno de trabajo que especifique el usuario, el trigger es una herramienta que llama al agente principal (AsyncMini) como si fuera el usuario, por lo que también puede tomarse como agente normal-request o como action-request.

el trigger se especifica cuando el usuario selecciona la herramienta trigger en el chat

plan:
cuando el usuario seleccione trigger
flujo: 
cuando el usuario de la instruccion en su input, un modelo convierte el input en una descripción o lista de instrucciones

"muestra un mensaje cuando en pantalla s emuestre un venado o algún tipo de ave de corral"

output: [
    "venado",
    "una gallina",
    "guajolote",
    "pollo",
] <- de aquí habrán 2 variantes, la original, la cual se usará para el modelo de img text match

y se crea una copia: en la que se guardará una descripción ambigua de un modelo de generar una descripción de la imágen