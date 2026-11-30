// Shared personalized state: saved campaigns (favorites).
// Logged in -> stored on the server per user. Guest -> stored locally on the device,
// and moved to the account after login.
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as savedService from "../../services/savedService.js";
import { guestSavedStorage } from "../../services/storage.js";
import { invalidate } from "../../services/queryCache.js";
import { logoutUser } from "../auth/authSlice.js";

// short card data that the guest list needs without the API
function toGuestCard(campaign) {
  return {
    id: campaign.id,
    title: campaign.title,
    platform: campaign.platform,
    platform_display: campaign.platform_display,
    budget: campaign.budget,
    end_date: campaign.end_date,
    days_left: campaign.days_left,
    company_name: campaign.company_name,
    niche: campaign.niche,
    status: campaign.status,
    savedAt: new Date().toISOString(),
    note: "",
  };
}

export const loadSavedIds = createAsyncThunk("saved/loadIds", (_, { signal }) =>
  savedService.fetchSavedIds(signal),
);

export const toggleSaved = createAsyncThunk(
  "saved/toggle",
  async (campaign, { getState, rejectWithValue }) => {
    const { auth, saved } = getState();
    try {
      if (!auth.user) {
        return { guest: true, campaign };
      }
      const savedId = saved.ids[campaign.id];
      if (savedId) {
        await savedService.removeSaved(savedId);
        return { campaignId: campaign.id, savedId: null };
      }
      const created = await savedService.saveCampaign(campaign.id);
      return { campaignId: campaign.id, savedId: created.id };
    } catch (error) {
      return rejectWithValue({ message: error.message });
    }
  },
);

// after login: send the guest favorites to the account, then clear them from the device
export const mergeGuestSaved = createAsyncThunk("saved/mergeGuest", async (_, { getState, dispatch }) => {
  const guestItems = getState().saved.guestItems;
  for (const item of guestItems) {
    try {
      await savedService.saveCampaign(item.id, item.note || "");
    } catch {
      // already saved or the campaign is gone: skip it
    }
  }
  guestSavedStorage.clear();
  await dispatch(loadSavedIds());
  invalidate("saved");
  return guestItems.length;
});

const savedSlice = createSlice({
  name: "saved",
  initialState: {
    ids: {}, // { [campaignId]: savedId } for the logged-in user
    guestItems: guestSavedStorage.get(), // cards saved by a guest
    status: "idle",
    error: null,
  },
  reducers: {
    updateGuestNote(state, action) {
      const item = state.guestItems.find((card) => card.id === action.payload.id);
      if (item) item.note = action.payload.note;
      guestSavedStorage.set(state.guestItems);
    },
    removeGuestItem(state, action) {
      state.guestItems = state.guestItems.filter((card) => card.id !== action.payload);
      guestSavedStorage.set(state.guestItems);
    },
    forgetSaved(state, action) {
      delete state.ids[action.payload];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadSavedIds.pending, (state) => {
        state.status = "loading";
      })
      .addCase(loadSavedIds.fulfilled, (state, action) => {
        state.status = "idle";
        state.ids = Object.fromEntries(
          Object.entries(action.payload || {}).map(([key, value]) => [Number(key), value]),
        );
      })
      .addCase(loadSavedIds.rejected, (state) => {
        state.status = "idle";
      })
      .addCase(toggleSaved.fulfilled, (state, action) => {
        state.error = null;
        if (action.payload.guest) {
          const { campaign } = action.payload;
          const exists = state.guestItems.some((card) => card.id === campaign.id);
          state.guestItems = exists
            ? state.guestItems.filter((card) => card.id !== campaign.id)
            : [toGuestCard(campaign), ...state.guestItems];
          guestSavedStorage.set(state.guestItems);
          return;
        }
        const { campaignId, savedId } = action.payload;
        if (savedId) state.ids[campaignId] = savedId;
        else delete state.ids[campaignId];
        invalidate("saved");
      })
      .addCase(toggleSaved.rejected, (state, action) => {
        state.error = action.payload?.message || "Could not save";
      })
      .addCase(mergeGuestSaved.fulfilled, (state) => {
        state.guestItems = [];
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.ids = {};
      });
    // loading the ids after login is done by the listener in app/store.js
  },
});

export const { updateGuestNote, removeGuestItem, forgetSaved } = savedSlice.actions;
export default savedSlice.reducer;

export const selectSavedIds = (state) => state.saved.ids;
export const selectGuestItems = (state) => state.saved.guestItems;
export const selectSavedCount = (state) =>
  state.auth.user ? Object.keys(state.saved.ids).length : state.saved.guestItems.length;
