import mongoose from "mongoose";

const schema = new mongoose.Schema({
  portfolioId: { type: mongoose.Schema.Types.ObjectId, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  title: { type: String, required: true },
  data: { type: mongoose.Schema.Types.Mixed, required: true },
  sourceRevision: { type: Number, required: true },
  sourceUpdatedAt: { type: Date, required: true },
}, { timestamps: true, minimize: false });
schema.index({ portfolioId: 1, sourceRevision: -1 }, { unique: true });
export const PortfolioVersion = mongoose.models.PortfolioVersion || mongoose.model("PortfolioVersion", schema);

// A maximum of five snapshots and 20 MiB of BSON per portfolio.
export async function archivePortfolioVersion(before: any, session: mongoose.ClientSession) {
  await PortfolioVersion.create([{portfolioId:before._id,userId:before.userId,title:before.title,data:before.data,sourceRevision:before.revision,sourceUpdatedAt:before.updatedAt}],{session});
  const rows = await PortfolioVersion.aggregate([
    {$match:{portfolioId:before._id}},
    {$sort:{sourceRevision:-1}},
    {$project:{bytes:{$bsonSize:"$$ROOT"}}},
  ]).session(session);
  let bytes=0;
  const remove: mongoose.Types.ObjectId[]=[];
  for(const [index,row] of rows.entries()) {
    bytes+=row.bytes;
    if(index>=5||bytes>20*1024*1024) remove.push(row._id);
  }
  if(remove.length) await PortfolioVersion.deleteMany({portfolioId:before._id,_id:{$in:remove}},{session});
}
