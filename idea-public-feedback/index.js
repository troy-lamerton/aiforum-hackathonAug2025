const { JSDOM } = require('jsdom');
const fs = require('fs');
const https = require('https');

(async () => {
    const titlesAndIds = await fetchPageOfSubmissions();
    for (const titleAndId of titlesAndIds) {
        await downloadPdf(titleAndId.id);
    }
})()

async function downloadPdf(docId) {
    const response = await fetch(`https://www.parliament.nz/en/pb/sc/submissions-and-advice/document/${docId}/?`, {
        "credentials": "omit",
        "headers": {
            "User-Agent": "Chrome/123.0 (Windows 8; rv:138.0)",
            "Accept": "text/html",
            "Accept-Language": "en-CA,en;q=0.5",
            "Upgrade-Insecure-Requests": "1",
        },
        "method": "GET",
        "mode": "cors"
    });
    const html = await response.text();
    // FIXME: use a real browser because there is no public api for advice
    const { window } = new JSDOM(html);
    const downloadLink = window.document.querySelector('.related-links__legacy-link');
    console.log(downloadLink)
    throw downloadLink
    
    const file = fs.createWriteStream(`${docId}.pdf`);
    https.get(downloadLink, (response) => {
        response.pipe(file);
        file.on('finish', () => {
            file.close();
            console.log(`Downloaded ${docId}.pdf`);
        });
    });
}

async function fetchPageOfSubmissions() {
    // hardcoded for a specific bill
    const response = await fetch("https://bills.parliament.nz/api/data/v1/search", {
        "credentials": "same-origin",
        "headers": {
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:141.0) Chrome/123.0",
            "Accept": "*/*",
            "Accept-Language": "en-US,en;q=0.5",
            "content-type": "application/json; charset=utf-8",
            "Sec-Fetch-Dest": "empty",
            "Sec-Fetch-Mode": "cors",
            "Sec-Fetch-Site": "same-origin",
            "Priority": "u=4"
        },
        "referrer": "https://bills.parliament.nz/v/6/bfaa07b4-837c-425e-0d57-08dd6ff875cc?Tab=sub",
        "body": `{
        \"id\":null,
        \"documentPreset\":11,\"keyword\":null,\"selectCommittee\":null,
        \"itemType\":null,\"itemSubType\":null,\"status\":[],\"documentTypes\":[],
        \"beforeCommittee\":null,\"billStage\":null,\"billStages\":[],\"billTab\":null,
        \"billId\":\"bfaa07b4-837c-425e-0d57-08dd6ff875cc\",\"includeBillStages\":null,\"subject\":null,\"person\":null,\"parliament\":null,\"dateFrom\":null,\"dateTo\":null,\"datePeriod\":null,\"restrictedFrom\":null,\"restrictedTo\":null,
        \"terminatedReason\":null,\"terminatedReasons\":[],
        \"column\":4,\"direction\":1,
        \"pageSize\":1000,\"page\":1
        }`,
        "method": "POST",
        "mode": "cors"
    });
    const data = await response.json();
    const advices = data.results.map(advice => ({
        id: advice.id,
        title: advice.title,
    }));
    console.log(advices)
    console.log(advices.length)
    return advices;
}
