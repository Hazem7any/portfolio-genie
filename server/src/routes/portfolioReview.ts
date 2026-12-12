import type {Router} from "express";
import {scoredHandler} from "./scoredReview.js";
export function registerPortfolioReview(router:Router){router.post("/analyzer",scoredHandler("analyzer"));}
