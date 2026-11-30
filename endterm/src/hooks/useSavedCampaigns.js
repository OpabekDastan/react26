import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  removeGuestItem,
  selectGuestItems,
  selectSavedCount,
  selectSavedIds,
  toggleSaved,
  updateGuestNote,
} from "../features/saved/savedSlice.js";
import { removeSaved, updateSavedNote } from "../services/savedService.js";
import { invalidate } from "../services/queryCache.js";
import { forgetSaved } from "../features/saved/savedSlice.js";
import { useToast } from "./useToast.js";

/**
 * Business logic of favorites: works the same for guests (device storage)
 * and for logged-in users (server, per user).
 */
export function useSavedCampaigns() {
  const dispatch = useDispatch();
  const toast = useToast();
  const isAuthenticated = useSelector((state) => Boolean(state.auth.user));
  const ids = useSelector(selectSavedIds);
  const guestItems = useSelector(selectGuestItems);
  const count = useSelector(selectSavedCount);

  const isSaved = useCallback(
    (campaignId) =>
      isAuthenticated ? Boolean(ids[campaignId]) : guestItems.some((card) => card.id === campaignId),
    [isAuthenticated, ids, guestItems],
  );

  const toggle = useCallback(
    async (campaign) => {
      const wasSaved = isSaved(campaign.id);
      try {
        await dispatch(toggleSaved(campaign)).unwrap();
        toast.success(wasSaved ? "Removed from saved" : "Saved to your list");
      } catch (error) {
        toast.error(error.message || "Could not save the campaign");
      }
    },
    [dispatch, isSaved, toast],
  );

  const updateNote = useCallback(
    async (item, note) => {
      if (!isAuthenticated) {
        dispatch(updateGuestNote({ id: item.id, note }));
        toast.success("Note saved on this device");
        return;
      }
      await updateSavedNote(item.id, note);
      invalidate("saved");
      toast.success("Note updated");
    },
    [dispatch, isAuthenticated, toast],
  );

  const remove = useCallback(
    async (item) => {
      if (!isAuthenticated) {
        dispatch(removeGuestItem(item.id));
        toast.success("Removed");
        return;
      }
      await removeSaved(item.id);
      dispatch(forgetSaved(item.campaign));
      invalidate("saved");
      toast.success("Removed from saved");
    },
    [dispatch, isAuthenticated, toast],
  );

  return { isAuthenticated, isSaved, toggle, updateNote, remove, guestItems, count };
}
