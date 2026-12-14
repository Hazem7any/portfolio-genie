import mongoose from 'mongoose';
// One aggregate document per UTC day. No identity, IP address or portfolio content is stored.
const schema = new mongoose.Schema({
  _id: {type: String, required: true},
  count: {type: Number, required: true, default: 0, min: 0},
}, {versionKey: false, collection: 'portfoliodownloadmetrics'});
export const DownloadMetric = mongoose.models.DownloadMetric || mongoose.model('DownloadMetric', schema);
export async function recordPortfolioDownload(day: string) {
  try {
    await DownloadMetric.updateOne({_id:day}, {$inc:{count:1}}, {upsert:true,setDefaultsOnInsert:false});
  } catch (error) {
    // Concurrent first requests on a new day may race on the unique _id.
    if ((error as {code?:number}).code !== 11000) throw error;
    const result = await DownloadMetric.updateOne({_id:day}, {$inc:{count:1}});
    if (result.matchedCount !== 1) throw error;
  }
}
