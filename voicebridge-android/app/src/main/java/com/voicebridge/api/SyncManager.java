package com.voicebridge.api;

import android.content.Context;
import android.content.SharedPreferences;
import android.util.Log;

import com.voicebridge.db.AppDatabase;
import com.voicebridge.models.Board;
import com.voicebridge.models.BoardItem;
import com.voicebridge.models.Icon;
import com.voicebridge.utils.FileDownloader;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;
import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

/**
 * Pulls boards (with embedded icons) from the Django backend, flattens the
 * embedded-icon JSON into the local Room schema, and triggers FileDownloader.
 *
 * BUG FIX history:
 *   v1 (broken): only inserted boards into Room; icons array was silently
 *                discarded because Board.items didn't exist as a field.
 *                Result: children saw empty boards forever.
 *   v2 (fixed):  Board.items is now an @Ignore'd transient list parsed by Gson,
 *                and we iterate it on sync to flatten each item into the icons
 *                table (icons table has its own row/col + boardId columns).
 */
public class SyncManager {

    private static final String TAG = "SyncManager";
    private static final String PREF_SYNC     = "vb_sync_prefs";
    private static final String KEY_LAST_SYNC = "last_synced_at";

    private final ApiService     apiService;
    private final AppDatabase    db;
    private final TokenStore     tokenStore;
    private final FileDownloader fileDownloader;
    private final ExecutorService executor;
    private final SharedPreferences syncPrefs;

    public SyncManager(Context context) {
        this.tokenStore     = new TokenStore(context);
        this.db             = AppDatabase.getDatabase(context);
        this.fileDownloader = new FileDownloader(context);
        this.executor       = Executors.newSingleThreadExecutor();
        this.syncPrefs      = context.getSharedPreferences(PREF_SYNC, Context.MODE_PRIVATE);

        Retrofit retrofit = new Retrofit.Builder()
                .baseUrl(tokenStore.getBaseUrl())
                .addConverterFactory(GsonConverterFactory.create())
                .build();
        this.apiService = retrofit.create(ApiService.class);
    }

    /**
     * Trigger a sync for a specific child's boards.
     * Uses the stored last-sync timestamp for incremental updates.
     */
    public void syncData(String childId) {
        String token = tokenStore.getAccess();
        if (token == null) {
            Log.w(TAG, "No access token — device not set up yet.");
            return;
        }
        final String bearerToken = "Bearer " + token;
        final String lastSynced  = syncPrefs.getString(KEY_LAST_SYNC + "_" + childId, null);

        apiService.syncBoards(bearerToken, childId, lastSynced)
                .enqueue(new Callback<SyncResponse>() {
                    @Override
                    public void onResponse(Call<SyncResponse> call,
                                           Response<SyncResponse> response) {
                        if (response.isSuccessful() && response.body() != null) {
                            SyncResponse body = response.body();
                            Log.d(TAG, "Sync received " + body.boards.size() + " boards.");

                            executor.execute(() -> {
                                persist(body, childId, bearerToken);
                                if (body.syncedAt != null) {
                                    syncPrefs.edit()
                                        .putString(KEY_LAST_SYNC + "_" + childId, body.syncedAt)
                                        .apply();
                                }
                            });
                        } else {
                            Log.w(TAG, "Sync failed — HTTP " + response.code());
                        }
                    }

                    @Override
                    public void onFailure(Call<SyncResponse> call, Throwable t) {
                        Log.e(TAG, "Sync network error — app will use offline cache", t);
                    }
                });
    }

    /**
     * THE FIX: flatten embedded items[].icon into the icons table, then
     * trigger FileDownloader for each board.
     *
     * Runs on the background executor so DB writes never block the UI.
     */
    private void persist(SyncResponse body, String childId, String bearerToken) {
        List<Board> roomBoards = new ArrayList<>();
        List<Icon>  roomIcons  = new ArrayList<>();

        for (Board board : body.boards) {
            board.childId = childId;
            roomBoards.add(board);

            if (board.items == null) continue;

            for (BoardItem item : board.items) {
                if (item.icon == null) continue;

                Icon ic = new Icon();
                ic.id              = String.valueOf(item.icon.id);
                ic.boardId         = board.id;
                ic.label           = item.icon.label != null ? item.icon.label : "";
                ic.category        = item.icon.category != null ? item.icon.category : "OTHER";
                ic.ttsText         = item.icon.ttsText;
                ic.remoteImageUrl  = item.icon.image;
                ic.remoteAudioUrl  = item.icon.audio;
                ic.row             = item.row;
                ic.col             = item.col;
                ic.isActive        = true;
                ic.updatedAt       = item.icon.updatedAt;
                roomIcons.add(ic);
            }
        }

        // Single transaction → no half-synced state if anything fails partway through.
        db.runInTransaction(() -> {
            // Wipe old icons for every board we're about to refresh, so the placements
            // reflect the new layout (caregiver may have rearranged the grid).
            for (Board b : roomBoards) {
                db.iconDao().deleteIconsForBoard(b.id);
            }
            db.iconDao().insertBoards(roomBoards);
            if (!roomIcons.isEmpty()) {
                db.iconDao().insertIcons(roomIcons);
            }
        });

        // Kick off file downloads OUTSIDE the transaction (they're long-running).
        for (Board b : roomBoards) {
            fileDownloader.downloadPendingFiles(b.id, bearerToken);
        }

        Log.d(TAG, "Persisted " + roomBoards.size() + " boards, "
                                 + roomIcons.size()  + " icons.");
    }
}
