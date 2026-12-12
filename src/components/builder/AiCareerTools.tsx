import type {PortfolioData} from "../../types/portfolio";
import ScoredReview from "./ScoredReview";
export default function AiCareerTools({data,ready}:{data:PortfolioData;ready:boolean}){return <ScoredReview data={data} ready={ready} mode="jobmatch"/>;}
