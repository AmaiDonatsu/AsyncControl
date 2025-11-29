import React, { useState, useEffect } from 'react';
import './styles/ReportGenerator.css';
import { dataAnalystGemini } from '../logic/api/aiRequest';
import MarkDownViewer from './resources/MarkDownViewer';
import ComboBox from './resources/ComboBox';
import { getIdsReports, getReportsByReportId, addReport } from '../storage/reportsAnalyst';

const ReportGenerator = ({ dataObject, reportId }) => {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [existingReports, setExistingReports] = useState([]);
    const [selectedReportId, setSelectedReportId] = useState(null);

    const generateReport = async () => {
        setLoading(true);
        try {
            const response = await dataAnalystGemini({
                content: `Generate a detailed report based on the following data: ${JSON.stringify(dataObject)}`
            });
            await addReport({ reportId, content: response, timestamp: new Date().toISOString() });
            setReport(response);
        } catch (error) {
            console.error('Error generating report:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectReport = async (idReport) => {
        const report = await getReportsByReportId(idReport);
        console.log('Selected report:', report[0]);
        setReport(report[0].content);
        setSelectedReportId(idReport);
    };

    useEffect(() => {
        const fetchExistingReports = async () => {
            try {
                const reports = await getReportsByReportId(reportId);
                setExistingReports(reports);
            } catch (error) {
                console.error('Error fetching existing reports:', error);
            }
        };

        fetchExistingReports();
    }, [reportId]);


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
            {existingReports && existingReports.length > 0 && (
                <div className="existing-reports">
                    <h3>Existing Reports:</h3>
                    <ComboBox
                        options={existingReports.map(r => ({
                            label: `${r.timestamp ? new Date(r.timestamp).toLocaleString() : r.reportId || 'Report'} - ${r.content.output_text ? r.content.output_text.slice(0, 30) : ''}...`,
                            value: r.reportId
                        }))}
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