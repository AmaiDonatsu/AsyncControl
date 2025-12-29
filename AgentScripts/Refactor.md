Prompt para limpiar el Cliente:

"Estoy refactorizando AsyncControl (React/Electron). Antes, el archivo src/logic/AgentLogic/commandExe.js parseaba comandos con Regex. Ya no necesito eso porque el servidor maneja la lógica.

Ayúdame a refactorizar el hook useAgent.js y el componente de chat:

Elimina la llamada a commandExe.

Simplemente envía el input del usuario tal cual por el WebSocket al servidor.

Muestra la respuesta del servidor en el chat.

El objetivo es que el frontend sea solo una interfaz de visualización y entrada, delegando toda la inteligencia al backend."