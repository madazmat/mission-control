import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  getWeightLog,
  getTrainingHistory,
  getLatestDailyLog,
  formatNZDate,
} from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HealthPage() {
  const weights = getWeightLog();
  const training = getTrainingHistory();
  const dailyLog = getLatestDailyLog();

  const latestWeight = weights[0];
  const latestTraining = training[0];

  // Calculate trend
  const weightTrend = weights.length >= 2
    ? (weights[0].weight - weights[Math.min(6, weights.length - 1)].weight).toFixed(1)
    : "0";

  // Weekly volume calculation (last 7 days)
  const recentTraining = training.slice(0, 7);
  const weeklyDuration = recentTraining.reduce((acc, t) => {
    const mins = parseDuration(t.duration);
    return acc + mins;
  }, 0);

  return (
    <div className="min-h-full bg-background p-6">
      <header className="mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">HEALTH & FITNESS</h1>
          <Badge variant="outline" className="border-emerald-500/30 text-emerald-400">
            18.6 kg lost
          </Badge>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Weight trends, training history, and race preparation metrics.
        </p>
      </header>

      {/* Top Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card className="border-border/50 bg-card/60 shadow-[0_0_12px_rgba(16,185,129,0.08)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.15em]">
              Current Weight
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {latestWeight?.weight ?? "—"}
              <span className="text-sm font-normal text-muted-foreground ml-1">kg</span>
            </div>
            <div className="text-xs text-muted-foreground font-mono mt-1">{latestWeight?.date ? formatNZDate(latestWeight.date) : "—"}</div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60 shadow-[0_0_12px_rgba(245,158,11,0.08)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.15em]">
              7-Day Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${Number(weightTrend) <= 0 ? "text-emerald-400" : "text-amber-400"}`}>
              {Number(weightTrend) <= 0 ? "" : "+"}{weightTrend}
              <span className="text-sm font-normal text-muted-foreground ml-1">kg</span>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {Number(weightTrend) <= 0 ? "Down — good direction" : "Up — watch intake"}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60 shadow-[0_0_12px_rgba(6,182,212,0.08)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.15em]">
              Weekly Volume
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {Math.round(weeklyDuration)}
              <span className="text-sm font-normal text-muted-foreground ml-1">min</span>
            </div>
            <div className="text-xs text-muted-foreground mt-1">Target: 195 min/week</div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60 shadow-[0_0_12px_rgba(139,92,246,0.08)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.15em]">
              Race Countdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-violet-400">
              {getWeeksToRace()}
              <span className="text-sm font-normal text-muted-foreground ml-1">weeks</span>
            </div>
            <div className="text-xs text-muted-foreground mt-1">Dunedin Half Marathon · 13 Sept 2026</div>
          </CardContent>
        </Card>
      </div>

      <Separator className="my-6 bg-border/30" />

      {/* Weight History Chart */}
      <Card className="border-border/50 bg-card/60 mb-6">
        <CardHeader>
          <CardTitle className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.15em]">
            Weight History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {weights.slice(0, 14).map((entry) => (
              <div key={formatNZDate(entry.date)} className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground font-mono w-24">{formatNZDate(entry.date)}</span>
                <div className="flex-1 h-2 rounded-full bg-muted/40 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500/60 transition-all"
                    style={{ width: `${Math.max(10, (entry.weight / 130) * 100)}%` }}
                  />
                </div>
                <span className="text-xs font-mono w-12 text-right">{entry.weight}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Training History */}
      <Card className="border-border/50 bg-card/60 mb-6">
        <CardHeader>
          <CardTitle className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.15em]">
            Training Sessions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {training.slice(0, 10).map((entry) => (
              <div
                key={`${formatNZDate(entry.date)}-${entry.activity}`}
                className="flex items-center justify-between rounded-lg bg-muted/20 px-3 py-2.5 border border-border/30"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{entry.activity}</span>
                    <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-400">
                      {formatNZDate(entry.date)}
                    </Badge>
                  </div>
                  <div className="flex gap-3 text-xs text-muted-foreground font-mono mt-1">
                    <span>{entry.duration}</span>
                    <span>·</span>
                    <span>{entry.distance}</span>
                    <span>·</span>
                    <span>{entry.pace}</span>
                    <span>·</span>
                    <span>HR {entry.hr}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Today's Log */}
      {dailyLog && (
        <Card className="border-border/50 bg-card/60">
          <CardHeader>
            <CardTitle className="text-[10px] font-medium text-muted-foreground uppercase tracking-[0.15em]">
              Today&apos;s Log
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-sm text-muted-foreground whitespace-pre-wrap font-mono">
              {dailyLog}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function parseDuration(dur: string): number {
  const match = dur.match(/(\d+):(\d+)/);
  if (match) {
    return parseInt(match[1]) * 60 + parseInt(match[2]);
  }
  return 0;
}

function getWeeksToRace(): number {
  const raceDate = new Date("2026-09-13");
  const now = new Date();
  const diffMs = raceDate.getTime() - now.getTime();
  const diffWeeks = Math.ceil(diffMs / (7 * 24 * 60 * 60 * 1000));
  return Math.max(0, diffWeeks);
}
