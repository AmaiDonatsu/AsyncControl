import db from "./db";

async function addReport(reportData) {
    const { reportId, content, timestamp } = reportData;
    await db.reports_analyst.add({
        reportId,
        content,
        timestamp: timestamp || new Date().toISOString()
    });
};

async function getReports() {
    const reports = await db.reports_analyst.toArray();
    return reports;
};

async function clearReports() {
    await db.reports_analyst.clear();
};

async function getIdsReports() {
    const reports = await db.reports_analyst.toArray();
    const reportIds = [...new Set(reports.map(report => report.reportId))];
    return reportIds;
};

async function getReportsByReportId(reportId) {
    const reports = await db.reports_analyst
        .where('reportId').equals(reportId).toArray();
    return reports;
};

export { addReport, getReports, clearReports, getIdsReports, getReportsByReportId };