import type {Router} from "express";
import {scoredHandler} from "./scoredReview.js";
export function registerCareerTools(router:Router){router.post("/jobmatch",scoredHandler("jobmatch"));}
