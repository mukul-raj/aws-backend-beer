const mongoose = require("mongoose");
const { Schema } = mongoose;

const RepositorySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
    },
    content: [
      {
        type: String,
      },
    ],
    visibility: {
      type: Boolean,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    issues: [
      {
        type: Schema.Types.ObjectId,
        ref: "Issue",
      },
    ],
  },
  {
    timestamps: true,
  }
);

//Middleware to auto-update the user's repositories list
RepositorySchema.post("save", async function (doc) {
  try {
    await mongoose.model("User").findByIdAndUpdate(doc.owner, {
      $addToSet: { repositories: doc._id },
    });
  } catch (error) {
    console.error("Error updating user's repositories:", error);
  }
});

const Repository = mongoose.model("Repository", RepositorySchema);
module.exports = Repository;
