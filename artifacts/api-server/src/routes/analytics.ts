import { Router, type IRouter } from "express";
import {
  GetAnalyticsSummaryQueryParams,
  GetAnalyticsSummaryResponse,
  GetChapterBenchmarkParams,
  GetChapterBenchmarkResponse,
  SubscribeBenchmarkBody,
  SubscribeBenchmarkResponse,
} from "@workspace/api-zod";
import {
  getAnalyticsSummary,
  getChapterBenchmark,
  subscribeBenchmarkEmail,
} from "../lib/game/analytics";
import { findChapter } from "../lib/game/chapters";

const router: IRouter = Router();

router.get("/analytics/summary", async (req, res): Promise<void> => {
  const parsed = GetAnalyticsSummaryQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid profile filter" });
    return;
  }
  res.setHeader("Cache-Control", "no-store");
  const summary = await getAnalyticsSummary(parsed.data.profile);
  res.json(GetAnalyticsSummaryResponse.parse(summary));
});

router.get("/analytics/chapter/:chapterId", async (req, res): Promise<void> => {
  const parsed = GetChapterBenchmarkParams.safeParse(req.params);
  if (!parsed.success || !findChapter(parsed.data.chapterId)) {
    res.status(404).json({ error: "Chapter not found" });
    return;
  }
  res.setHeader("Cache-Control", "no-store");
  const benchmark = await getChapterBenchmark(parsed.data.chapterId);
  res.json(GetChapterBenchmarkResponse.parse(benchmark));
});

router.post("/benchmarks/subscribe", async (req, res): Promise<void> => {
  const origin = req.get("origin");
  const host = req.get("x-forwarded-host") ?? req.get("host");
  if (origin && new URL(origin).host !== host) {
    res.status(403).json({ error: "Cross-origin writes are not allowed" });
    return;
  }
  const parsed = SubscribeBenchmarkBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please enter a valid email address" });
    return;
  }
  const result = await subscribeBenchmarkEmail(
    parsed.data.email,
    parsed.data.profile,
    parsed.data.chapter_id,
  );
  res.status(201).json(SubscribeBenchmarkResponse.parse(result));
});

export default router;
