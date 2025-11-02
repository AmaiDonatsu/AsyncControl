import  { agentClassifier, agentSummaryzer, agentVerifier, comandsWriter } from "../api/aiRequest.js";
import onSendMessage from "../messages/sendMessageAndGetResponseProcess.js";

const agent = async (input, messages, keyId, dispatch) => {
    // clasificador
    console.log("Classifying the request...", input);
    const inputForAssistant = {
        role: "user",
        content: input
    };
    
    const kindRequest = await agentClassifier(inputForAssistant);

    const kindRequestType = kindRequest.output_text;
    // si no es accion, respuesta normal
    //si es pregunta en base a entorno, enviar pregunta y que haga respuesta normal en base al contexto
    
    // si es accion, devolver accion
    // obtener entorno
    // sumaryzer, toma el input del usuario y el contexto, y devuelve un resumen lógico y estructurado para que el agente pueda actuar

    switch (kindRequestType) {
        case "normal-request":
            console.log("normal-request detected");
            onSendMessage(input, messages, keyId, dispatch);
            break;
        case "context-question":
            console.log("context-question detected");
            onSendMessage(input, messages, keyId, dispatch);
            break;
        case "action-request":
            console.log("action-request detected");
            break;
        default:
            return "";
    };

    // comienza el proceso
    // verificador, toma el entorno actual, la acción resumida y verifica si la acción es posible
    
    // while -init-
    // segundo verificador, toma la acción verificada y el entorno, y verifica si la acción ya está completada.

    // mientras la acción no esté completada:
    // se le da al agente el entorno actual y la acción resumida
    // el agente envía un comando, se obtiene el resultado de su comando y se guarda en el contexto, y el comando se guarda en el historial
    // el agente recibe el nuevo contexto, la acción resumida y el historial de comandos, y decide si la acción está completada.
    // while -end-
};

const agentProcess = async (input, messages, keyId, dispatch) => {
    const summary = await agentSummaryzer(input);
    console.log("Summary of the request:", summary);

    // obtener entorno actual del dispositivo

    const completedStatus = await agentVerifier(summary);
    const completedStatusText = completedStatus.output_text;
    console.log("Completed status:", completedStatus);

    if (completedStatusText === "completada") {
        console.log("Action already completed.");
        return;
    }

    // mientras la acción no esté completada:
    let actionCompleted = false;

    while (!actionCompleted) {
        // comprovar
        const verificationStatus = await agentVerifier(summary);
        const verificationStatusText = verificationStatus.output_text;
        actionCompleted = (verificationStatusText === "completada");

        if (actionCompleted) {
            console.log("Action completed.");
            break;
        }

        // obtener comando del agente
        const commandResponse = await comandsWriter(summary);
        const command = commandResponse.output_text;
        console.log("Agent command:", command);


    }
};


const inputFormatter = async (historyChanges) => {
    const example = [
        {
            role: "assistant",
            content: "comando",
        },
        {
            role: "user",
            content: [
                {
                    type: "input_text",
                    text: "texto de ejemplo",
                },

                {
                    type: "input_image",
                    image_url: "url de la imagen",
                }
            ],
        },
    ];
}


export default agent;

