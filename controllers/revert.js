const fs = require("fs");
const path = require("path");
const { promisify } = require("util");

const readdir = promisify(fs.readdir);
const copyFile = promisify(fs.copyFile);

async function revertRepo(commitID) {
  console.log("Revert command triggered with Commit ID:", commitID);

  const repoPath = path.resolve(process.cwd(), ".bGit");
  const commitsPath = path.join(repoPath, "commits");
  const commitDir = path.join(commitsPath, commitID);

  console.log("Looking for commit folder at:", commitDir);

  try {
    if (!fs.existsSync(commitDir)) {
      console.error("Commit folder does NOT exist!");
      return;
    }

    const files = await readdir(commitDir);
    console.log("Files found in commit:", files);

    if (files.length === 0) {
      console.error("No files to restore in this commit!");
      return;
    }

    const parentDir = path.resolve(repoPath, "..");
    console.log("Restoring files into:", parentDir);

    for (const file of files) {
      const src = path.join(commitDir, file);
      const dest = path.join(parentDir, file);
      console.log(`Copying ${src} → ${dest}`);
      await copyFile(src, dest);
    }

    console.log(`Commit ${commitID} reverted successfully!`);
  } catch (err) {
    console.error("Error during revert:", err);
  }
}

module.exports = { revertRepo };
