import { yamltranslator as yamlTranslatorApi } from "../api/aiRequest";
import { idGeneration } from "./generations";
import { addYamlScript, getYamlScriptById } from "../../storage/yamlScripts";

const generateAndSaveYaml = async (input, modelName = "gemini-3-pro-preview") => {
    const response = await yamlTranslatorApi(input, modelName);
    const generatedId = idGeneration('deterministic', input);

    const existing = await getYamlScriptById(generatedId);
    if (!existing) {
        await addYamlScript(generatedId, response.output_text);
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