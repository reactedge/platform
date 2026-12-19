import PDFDocument from "pdfkit";
import {widgetPrompt, estimate, money, paletteText, refund, domainNotice, statuses, type ProjectRecord} from "./model";

const green = "#176b5b";
const ink = "#183c36";
function heading(doc: PDFKit.PDFDocument, title: string) {
    if (doc.y > 690) doc.addPage();
    doc.moveDown().font("Helvetica-Bold").fontSize(13).fillColor(green).text(title, 48);
    doc.moveDown(0.45).font("Helvetica").fontSize(11).fillColor(ink);
}

function line(doc: PDFKit.PDFDocument, title: string, value: string) {
    if (doc.y > 730) doc.addPage();
    const y = doc.y;
    doc.text(title, 48, y, {width: 350});
    doc.text(value, 400, y, {width: 146, align: "right"});
    doc.moveDown(0.5);
}

function pricing(doc: PDFKit.PDFDocument, project: ProjectRecord) {
    const {brief, config, due} = project;
    const {lines, discount, hosting, total, fee} = estimate(brief, config.settings);
    heading(doc, "Website build  /  GBP");
    for (const item of lines) line(doc, item.label, money(item.amount * 100));
    if (discount) line(doc, config.settings.discountPercent + "% launch discount", "-" + money(discount));
    if (hosting) line(doc, "Hosting • first year", money(hosting));
    doc.font("Helvetica-Bold").fontSize(14);
    line(doc, "Total", money(total));
    doc.font("Helvetica").fontSize(11);
    line(doc, ["approved","pending"].includes(project.status) ? "Payable after approval" : "Paid", money(due));
    if (hosting) doc.text(`Hosting for ${brief.domain} at ${money(hosting)}/year. ${config.data.hostingSpec}`, 48);
    heading(doc, "Terms and follow-up");
    doc.text(refund(fee));
    if (hosting) doc.moveDown(0.4).text(domainNotice);
    if (config.data.termsUrl) doc.moveDown(0.4).text(config.data.termsUrl, {link: config.data.termsUrl});
    doc.moveDown().text("Please quote the project reference in all correspondence. Deployment requires a separate human review.");
}

export function pdf(project: ProjectRecord) {
    const {brief, created, id, status} = project;
    const doc = new PDFDocument({size: "A4", margin: 48, bufferPages: true, info: {Title: "Website quote " + id}});
    doc.rect(0, 0, 596, 116).fill(ink);
    doc.fillColor("white").font("Helvetica-Bold").fontSize(23).text("ReactEdge  /  Website quote");
    doc.font("Helvetica").fontSize(11).moveDown(0.4).text(created.slice(0, 10) + "     •     " + statuses[status]);
    doc.fillColor(ink).text("Reference   " + id, 48, 138);
    doc.moveDown(0.35).text("Prepared for   " + brief.email);
    pricing(doc, project);
    doc.addPage();
    heading(doc, "Project brief");
    doc.text("These prompts describe the requested site. The quoted scope covers one static page and the itemised widgets. Additional pages require separate approval.").moveDown();
    doc.text("Purpose: " + brief.purpose);
    doc.moveDown(0.5).text("Problem to solve: " + brief.problem);
    if (brief.designPrompt) {
        heading(doc, "Prompt 1 · Website brief");
        doc.text(brief.designPrompt);
    }
    heading(doc, "Prompt 2 · ReactEdge integration");
    doc.text(widgetPrompt(brief));
    doc.moveDown(0.5).text("Palette: " + brief.palette + " / " + paletteText(brief));
    if (!brief.code) doc.moveDown(0.5).text("Source code access excluded.");
    if (!brief.hosting) doc.moveDown(0.5).text("Hosting excluded.");
    const {count} = doc.bufferedPageRange();
    for (let i = 0; i < count; i++) {
        doc.switchToPage(i);
        doc.fontSize(9).fillColor(green).text(id + "    /    " + (i + 1) + " of " + count, 48, 780, {lineBreak: false});
    }
    return doc;
}
