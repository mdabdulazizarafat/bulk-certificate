// Bulk Certificate Export from Illustrator
// Replace {{NAME}} and {{ID}} from CSV
// Export each as PDF

function readCSV(filePath) {
    var file = new File(filePath);
    var data = [];
    if (file.open("r")) {
        while (!file.eof) {
            var line = file.readln();
            if (line !== "") {
                var parts = line.split(",");
                if (parts.length >= 2) {
                    data.push({ name: parts[0], id: parts[1] });
                }
            }
        }
        file.close();
    }
    return data;
}


function replaceInGroup(group, name, id) {
    for (var i = 0; i < group.pageItems.length; i++) {
        var item = group.pageItems[i];

        if (item.typename === "TextFrame") {
            if (item.contents.indexOf("{{NAME}}") !== -1) {
                item.contents = item.contents.replace("{{NAME}}", name);
            }
            if (item.contents.indexOf("{{ID}}") !== -1) {
                item.contents = item.contents.replace("{{ID}}", id);
            }
        }
        else if (item.typename === "GroupItem") {
            replaceInGroup(item, name, id);
        }
    }
}

function replacePlaceholders(doc, name, id) {
    replaceInGroup(doc, name, id);
}

function exportCertificate(doc, name, id, outputFolder) {
    replacePlaceholders(doc, name, id);

    var file = new File(outputFolder + "/" + name + "-" + id + ".pdf");
    var saveOpts = new PDFSaveOptions();
    doc.saveAs(file, saveOpts);
}

function main() {
    var csvFile = File.openDialog("Select CSV file");
    if (csvFile == null) return;

    var data = readCSV(csvFile.fsName);
    if (data.length < 2) {
        alert("CSV is empty or missing rows!");
        return;
    }

    var doc = app.activeDocument;
    var outputFolder = Folder.selectDialog("Select Output Folder");
    if (outputFolder == null) return;

    for (var i = 1; i < data.length; i++) {
        var name = data[i].name;
        var id = data[i].id;
        exportCertificate(doc, name, id, outputFolder);

        app.undo(); 
    }

    alert("Certificates exported successfully!");
}

main();
