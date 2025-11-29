import React, { useState, useEffect } from 'react';
import './styles/ReportGenerator.css';
import { dataAnalystGemini } from '../logic/api/aiRequest';
import MarkDownViewer from './resources/MarkDownViewer';
import ComboBox from './resources/ComboBox';
import { getIdsReports, getReportsByReportId, addReport, getReports } from '../storage/reportsAnalyst';

const ReportGenerator = ({ dataObject, reportId }) => {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [allReports, setAllReports] = useState([]);
    const [selectedReportId, setSelectedReportId] = useState(null);

    const generateReport = async () => {
        setLoading(true);
        try {
            const response = await dataAnalystGemini({
                content: `Generate a detailed report based on the following data: ${dataObject}`
            });
            const newReportId = `report-${reportId}-${Date.now()}`;
            await addReport({ reportId: newReportId, content: response, timestamp: new Date().toISOString() });
            setReport(response);
            setSelectedReportId(newReportId);
            
            // Recargar lista de reportes
            await loadAllReports();
        } catch (error) {
            console.error('Error generating report:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectReport = (selectedReportId) => {
        const selectedReport = allReports.find(r => r.reportId === selectedReportId);
        if (selectedReport) {
            console.log('Selected report:', selectedReport);
            setReport(selectedReport.content);
            setSelectedReportId(selectedReportId);
        }
    };

    const loadAllReports = async () => {
        try {
            const reports = await getReports();
            setAllReports(reports);
            console.log('Loaded reports:', reports);
        } catch (error) {
            console.error('Error fetching reports:', error);
        }
    };

    useEffect(() => {
        loadAllReports();
    }, []);


    return (
        <div className="report-generator">
            <h2>Report Generator Component</h2>
            <p>This is a placeholder for the Report Generator functionality.</p>
            <button onClick={generateReport} disabled={loading}>
                {loading ? 'Generating Report...' : 'Generate Report'}
            </button>
            {report && (
                <div className="report-output">
                    <h3>Generated Report:</h3>
                    <MarkDownViewer content={report} />
                </div>
            )}
            {allReports && allReports.length > 0 && (
                <div className="existing-reports">
                    <h3>Existing Reports ({allReports.length}):</h3>
                    <ComboBox
                        options={allReports.map(r => {
                            const timestamp = r.timestamp ? new Date(r.timestamp).toLocaleString() : 'Unknown date';
                            const preview = r.content?.output_text ? r.content.output_text.slice(0, 40) : 'No preview';
                            return {
                                label: `${timestamp} - ${preview}...`,
                                value: r.reportId
                            };
                        })}
                        onChange={handleSelectReport}
                        placeholder="Select an existing report"
                        value={selectedReportId}
                    />
                </div>
            )}
        </div>
    );
};

export default ReportGenerator;