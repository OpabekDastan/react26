import { useCallback, useMemo, useState } from "react";
import * as contracts from "../services/contractsService.js";
import * as deliverables from "../services/deliverablesService.js";
import { invalidate } from "../services/queryCache.js";
import { useFetch } from "./useFetch.js";
import { useToast } from "./useToast.js";

export const CONTRACT_STEPS = ["draft", "agreed", "in_progress", "completed"];

/**
 * The custom business operation: an accepted application becomes a contract that goes
 * draft -> agreed (blogger) -> in_progress (business) -> posts submitted (blogger) ->
 * posts approved (business) -> completed (business) -> reviews (both).
 * Every step changes data on the server and the page shows the new state at once.
 */
export function useContractWorkflow(contractId) {
  const toast = useToast();
  const [busy, setBusy] = useState(null);

  const contract = useFetch(
    contractId ? `contracts:detail:${contractId}` : null,
    useCallback((signal) => contracts.fetchContract(contractId, signal), [contractId]),
  );
  const posts = useFetch(
    contractId ? `contracts:posts:${contractId}` : null,
    useCallback((signal) => deliverables.fetchDeliverables({ contract: contractId }, signal), [contractId]),
  );
  const analytics = useFetch(
    contractId ? `contracts:analytics:${contractId}` : null,
    useCallback((signal) => deliverables.fetchContractAnalytics(contractId, signal), [contractId]),
  );

  const run = useCallback(
    async (name, action, message) => {
      setBusy(name);
      try {
        await action();
        toast.success(message);
        invalidate(`contracts:`, "contracts?", "dashboard", "applications", "campaign");
        return true;
      } catch (error) {
        toast.error(error.message);
        return false;
      } finally {
        setBusy(null);
      }
    },
    [toast],
  );

  const data = contract.data;
  const side = data?.my_side;
  const status = data?.status;

  // what the current user may do now (the server checks it again)
  const can = useMemo(
    () => ({
      agree: side === "blogger" && status === "draft",
      start: side === "business" && status === "agreed",
      editItems: side === "business" && status === "draft",
      submitPost: side === "blogger" && status === "in_progress",
      reviewPosts: side === "business" && status === "in_progress",
      complete:
        side === "business" &&
        status === "in_progress" &&
        data.posts_submitted > 0 &&
        data.posts_submitted === data.posts_approved,
      cancel: Boolean(side) && ["draft", "agreed", "in_progress"].includes(status),
      review: Boolean(side) && status === "completed" && !data?.my_review_id,
    }),
    [side, status, data],
  );

  const actions = useMemo(
    () => ({
      agree: () => run("agree", () => contracts.contractActions.agree(contractId), "You agreed to the contract"),
      start: () => run("start", () => contracts.contractActions.start(contractId), "Work started"),
      complete: () =>
        run("complete", () => contracts.contractActions.complete(contractId), "Contract completed"),
      cancel: (reason) =>
        run("cancel", () => contracts.contractActions.cancel(contractId, reason), "Contract cancelled"),
      addItem: (values) =>
        run("item", () => contracts.addContractItem(contractId, values), "Item added, total recalculated"),
      removeItem: (itemId) =>
        run("item", () => contracts.deleteContractItem(itemId), "Item removed"),
      submitPost: (values) =>
        run("post", () => deliverables.submitDeliverable(contractId, values), "Post submitted for review"),
      updatePost: (postId, values) =>
        run("post", () => deliverables.updateDeliverable(postId, values), "Post numbers updated"),
      approvePost: (postId, comment) =>
        run("post", () => deliverables.approveDeliverable(postId, comment), "Post approved"),
      requestChanges: (postId, comment) =>
        run("post", () => deliverables.requestChanges(postId, comment), "Changes requested"),
      review: (values) =>
        run("review", () => deliverables.createReview({ contract: contractId, ...values }), "Thank you for the review"),
    }),
    [run, contractId],
  );

  return {
    contract: data,
    posts: posts.data?.results || [],
    analytics: analytics.data,
    loading: contract.loading,
    error: contract.error,
    fromCache: contract.fromCache,
    busy,
    can,
    actions,
  };
}
