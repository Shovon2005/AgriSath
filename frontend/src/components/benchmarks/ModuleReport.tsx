import { Callout, Card, CardBody, CardHeader, CardTitle, Stat } from '@/components/ui';
import { MODULE_META, headline, type ModuleKey } from '@/lib/experiments';
import { formatNumber, formatPercent } from '@/lib/format';
import type { ExperimentsSummaryResponse } from '@/types/api';
import { ConfusionMatrix } from './ConfusionMatrix';
import { Leaderboard } from './Leaderboard';

type Experiments = ExperimentsSummaryResponse['experiments'];

export function ModuleReport({ module, exp }: { module: ModuleKey; exp: Experiments }) {
  const mod = exp.modules[module];
  const h = headline(exp, module);
  const m = mod.metrics as Record<string, unknown>;
  const reg = MODULE_META[module].kind === 'regression';
  const classes = (m.classes as string[] | undefined) ?? [];
  const matrix = m.confusion_matrix as number[][] | undefined;

  return (
    <div className="space-y-8">
      <p className="prose-note text-base">
        <strong className="text-ink">Task:</strong> {String(m.target_definition ?? MODULE_META[module].task)}
      </p>

      {h?.weak && (
        <Callout kind="warning" title={reg ? 'This model does not explain the target' : 'This model is close to chance'}>
          {reg
            ? `Test R² is ${formatNumber(h.value, 3)} versus ${formatNumber(h.baseline, 3)} for predicting the mean. Treat its output as informational only; the advisory uses agronomic calculations instead.`
            : `Accuracy of ${formatPercent(h.value, 1)} is barely above the ${formatPercent(h.baseline, 1)} baseline, so the label is not recoverable from these features. The advisory relies on rule-based irrigation physics.`}
        </Callout>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Selected model" value={<span className="text-xl">{String(m.selected_model)}</span>} />
        {reg ? (
          <>
            <Stat label="Test R²" value={formatNumber(Number(m.r2), 3)} detail={`CV ${formatNumber(Number(m.cv_r2_mean), 3)}`} />
            <Stat label="Test RMSE" value={formatNumber(Number(m.rmse), MODULE_META[module].digits)} unit={MODULE_META[module].unit} detail={`MAE ${formatNumber(Number(m.mae), MODULE_META[module].digits)}`} />
            {m.accuracy != null ? (
              <Stat label="Class accuracy" value={formatPercent(Number(m.accuracy), 1)} detail={`macro-F1 ${formatPercent(Number(m.f1_macro), 1)}`} />
            ) : (
              <Stat label="Test samples" value={String(m.test_samples)} />
            )}
          </>
        ) : (
          <>
            <Stat label="Test accuracy" value={formatPercent(Number(m.accuracy), 1)} detail={`CV ${formatPercent(Number(m.cv_accuracy_mean), 1)}`} />
            <Stat label="Macro F1" value={formatPercent(Number(m.f1_macro), 1)} detail={`CV ${formatPercent(Number(m.cv_f1_macro_mean), 1)}`} />
            <Stat label="Classes" value={String(m.n_classes)} detail={`${m.test_samples} test samples`} />
          </>
        )}
      </div>

      <Leaderboard module={module} rows={mod.benchmark as Record<string, number | string | boolean>[]} selected={String(m.selected_model)} />

      {matrix && classes.length > 0 && classes.length <= 6 && (
        <Card>
          <CardHeader><CardTitle>Confusion matrix</CardTitle></CardHeader>
          <CardBody><ConfusionMatrix classes={classes} matrix={matrix} /></CardBody>
        </Card>
      )}
    </div>
  );
}
