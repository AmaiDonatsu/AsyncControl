import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { generateAndSaveYaml, downloadYaml } from '../logic/utils/yamlTranslator';
import { existsYamlScript } from '../storage/yamlScripts';
import { idGeneration } from '../logic/utils/generations';
import './styles/ProcessResume.css';

const ProcessResume = ({ content, fullProcessData }) => {
    const [ isExpanded, setIsExpanded ] = useState(false);
    const [ yamlId, setYamlId ] = useState(null);
    const [ existsYaml, setExistsYaml ] = useState(false);
    const [ isGenerating, setIsGenerating ] = useState(false);
    
    const MAX_PREVIEW_LENGTH = 150;
    const shouldTruncate = content.length > MAX_PREVIEW_LENGTH;
    
    const getPreviewText = () => {
        if (!shouldTruncate) return content;
        return content.substring(0, MAX_PREVIEW_LENGTH) + '...';
    };

    const toggleExpand = () => {
        setIsExpanded(!isExpanded);
    };

    useEffect(() => {
        const contentId = idGeneration('deterministic', content);
        setYamlId(contentId);
    }, [content]);

    const handleGenerateOrDownloadYaml = async () => {
        if (isGenerating) return;

        if (existsYaml) {
            downloadYaml(yamlId);
        } else {
            setIsGenerating(true);
            try {
                await generateAndSaveYaml(content, fullProcessData);
                setExistsYaml(true);
                downloadYaml(yamlId);
            } catch (error) {
                console.error("Error generating YAML:", error);
            } finally {
                setIsGenerating(false);
            }
        }
    };

    useEffect(() => {
        async function checkYamlExistence() {
            if (yamlId) {
                const exists = await existsYamlScript(yamlId);
                setExistsYaml(exists); 
            }
        }
        checkYamlExistence();
    }, [yamlId]);

    return (
        <div className="process-resume-container">
            <button className="process-resume-action-btn" onClick={handleGenerateOrDownloadYaml} disabled={isGenerating}>
                <div> {isGenerating ? 'Generando...' : (existsYaml ? 'Descargar Yaml' : 'Generar Yaml')}</div>
            </button>
            <pre className="process-resume-content">
                <ReactMarkdown>{isExpanded ? content : getPreviewText()}</ReactMarkdown>
            </pre>
            {shouldTruncate && (
                <button 
                    className="process-resume-toggle" 
                    onClick={toggleExpand}
                >
                    {isExpanded ? '▲ Ver menos' : '▼ Ver más'}
                </button>
            )}
        </div>
    );
};

export default ProcessResume;
