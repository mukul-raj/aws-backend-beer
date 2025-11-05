const fs = require("fs").promises;
const path = require("path");
async function addRepo(filePath){
    const repoPath = path.resolve(process.cwd(),".bGit");
    const staggingPath = path.join(repoPath,"staging");

    try{
        await fs.mkdir(staggingPath, {recursive: true});
        const fileName = path.basename(filePath);
        await fs.copyFile(filePath, path.join(staggingPath,fileName));
        console.log(`fileName ${fileName} added to the staging area!`);
    } catch (err) {
        console.error("Error in adding file",err);
    }
}

module.exports = {addRepo};