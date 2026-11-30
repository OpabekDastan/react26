import { useState } from "react";
import { FormField } from "../ui/FormField.jsx";
import { InlineError } from "../ui/ErrorState.jsx";
import { useMeta } from "../../hooks/useMeta.js";
import { todayISO } from "../../utils/format.js";
import { fieldErrorsFromApi, validatePositiveNumber, validateRequired } from "../../utils/validation.js";

const EMPTY = {
  title: "",
  description: "",
  platform: "instagram",
  niche: "",
  budget: "",
  startDate: todayISO(1),
  endDate: todayISO(31),
};

export function fromCampaign(campaign) {
  return {
    title: campaign.title,
    description: campaign.description,
    platform: campaign.platform,
    niche: String(campaign.niche?.id || ""),
    budget: String(Number(campaign.budget)),
    startDate: campaign.start_date,
    endDate: campaign.end_date,
  };
}

function validate(values, isNew) {
  const errors = {};
  const title = validateRequired(values.title, "Title");
  if (title) errors.title = title;
  else if (values.title.trim().length < 3) errors.title = "Title must have at least 3 characters";
  if (!values.niche) errors.niche = "Choose a niche";
  const budget = validatePositiveNumber(values.budget, "Budget");
  if (budget) errors.budget = budget;
  if (!values.startDate) errors.startDate = "Start date is required";
  if (!values.endDate) errors.endDate = "End date is required";
  if (values.startDate && values.endDate && values.endDate < values.startDate) {
    errors.endDate = "End date must be after the start date";
  }
  if (isNew && values.endDate && values.endDate < todayISO()) {
    errors.endDate = "End date cannot be in the past";
  }
  if (values.description.length > 2000) errors.description = "Keep it under 2000 characters";
  return errors;
}

// one reusable form for "create" and "edit"
export function CampaignForm({ initialValues, onSubmit, submitLabel = "Save", isNew = true, onCancel }) {
  const { platforms, niches } = useMeta();
  const [values, setValues] = useState(initialValues || EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const change = (name) => (event) => {
    setValues((current) => ({ ...current, [name]: event.target.value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = validate(values, isNew);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    setFormError("");
    try {
      await onSubmit(values);
    } catch (error) {
      setErrors(fieldErrorsFromApi(error, { start_date: "startDate", end_date: "endDate" }));
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form card" onSubmit={submit} noValidate>
      <InlineError message={formError} />
      <FormField label="Title" required value={values.title} onChange={change("title")} error={errors.title} maxLength={200} placeholder="e.g. Autumn collection lookbook" />
      <FormField
        label="Description"
        as="textarea"
        rows={4}
        value={values.description}
        onChange={change("description")}
        error={errors.description}
        hint="What should bloggers create? Audience, format, key message."
      />
      <div className="form__row">
        <FormField label="Platform" as="select" required value={values.platform} onChange={change("platform")}>
          {platforms.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </FormField>
        <FormField label="Niche" as="select" required value={values.niche} onChange={change("niche")} error={errors.niche}>
          <option value="">Choose…</option>
          {niches.map((niche) => (
            <option key={niche.id} value={niche.id}>
              {niche.name}
            </option>
          ))}
        </FormField>
      </div>
      <div className="form__row form__row--3">
        <FormField label="Budget, ₸" type="number" min="1" step="1000" inputMode="numeric" required value={values.budget} onChange={change("budget")} error={errors.budget} />
        <FormField label="Start date" type="date" required value={values.startDate} onChange={change("startDate")} error={errors.startDate} />
        <FormField label="End date" type="date" required value={values.endDate} onChange={change("endDate")} error={errors.endDate} />
      </div>
      <div className="form__actions">
        {onCancel && (
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn--primary" disabled={saving}>
          {saving ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
