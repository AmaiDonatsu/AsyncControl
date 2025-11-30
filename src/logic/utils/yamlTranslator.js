import { yamltranslator as yamlTranslatorApi } from "../api/aiRequest";
import { idGeneration } from "./generations";
import { addYamlScript, getYamlScriptById } from "../../storage/yamlScripts";

const generateAndSaveYaml = async (input, fullProcessData, modelName = "gemini-3-pro-preview") => {
    let contentToProcess = input;
    
    if (fullProcessData) {
        console.log("Generating YAML with full process data...");
        contentToProcess = `SUMMARY:\n${input}\n\nFULL PROCESS EXECUTION DATA:\n${JSON.stringify(fullProcessData, null, 2)}`;
    }

    const response = await yamlTranslatorApi(contentToProcess, modelName);
    const generatedId = idGeneration('deterministic', input); // Keep ID based on summary for now, or change to contentToProcess? 
    // If we use contentToProcess, the ID changes if the process details change. That seems correct.
    // But the user might want to retrieve it later based on the summary shown in the UI?
    // The UI uses `content` (summary) to generate the ID for checking existence.
    // So we must use `input` (summary) for ID generation to match the UI's check.
    
    const existing = await getYamlScriptById(generatedId);
    if (!existing) {
        await addYamlScript(generatedId, response.output_text);
    } else {
        // If it exists, maybe we should update it? 
        // For now, let's assume if the summary is the same, the script is the same, 
        // unless we want to force regeneration.
        // But the user clicked "Generate", so maybe they want to overwrite?
        // The current logic checks `existsYaml` in the UI before calling this.
        // If `existsYaml` is false, it calls this.
        // So we are creating a new one.
    }

    return {
        id: generatedId,
        content: response.output_text
    };
};

const downloadYaml = (id, fileName = 'translated_script.yaml') => {
    getYamlScriptById(id).then(script => {
        if (!script) {
            console.error(`No YAML script found with ID: ${id}`);
            return;
        }
        const blob = new Blob([script.content], { type: 'application/x-yaml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
    });
};

export { downloadYaml, generateAndSaveYaml };
export default generateAndSaveYaml;