import type {PortfolioData} from "../../types/portfolio";
import ScoredReview, {type ReviewTarget} from "./ScoredReview";
export default function AiPortfolioReview({data,ready,onImprove}:{data:PortfolioData;ready:boolean;onImprove?:(target:ReviewTarget)=>void}){return <ScoredReview data={data} ready={ready} mode="analyzer" onImprove={onImprove}/>;}
