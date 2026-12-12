package com.voicebridge;

import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.widget.ImageButton;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.button.MaterialButton;
import com.voicebridge.adapters.IconAdapter;
import com.voicebridge.db.AppDatabase;
import com.voicebridge.models.Board;
import com.voicebridge.ui.SentenceStrip;
import com.voicebridge.utils.AudioPlayer;
import com.voicebridge.viewmodel.MainViewModel;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * The child's AAC board screen — full-screen landscape, immersive.
 *
 * The screen now has two regions:
 *   - Top: a horizontal "sentence strip" showing icons the child has
 *     tapped so far, plus a big blue **Speak** button on the right that
 *     plays the strip aloud in order, and a **clear** affordance.
 *   - Bottom: the grid of available icons (the board itself). Tapping an
 *     icon adds it to the strip AND plays it once for immediate feedback.
 *
 * This matches the canonical AAC interaction model (PECS / Proloquo2Go
 * style) — without it, the app is just a soundboard.
 */
public class MainActivity extends AppCompatActivity {

    private AudioPlayer     audioPlayer;
    private MainViewModel   viewModel;
    private IconAdapter     iconAdapter;
    private SentenceStrip   strip;
    private final ExecutorService io = Executors.newSingleThreadExecutor();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        final String boardId   = getIntent().getStringExtra("board_id");
        final String boardName = getIntent().getStringExtra("board_name");

        TextView tvBoardTitle = findViewById(R.id.tv_board_title);
        if (tvBoardTitle != null && boardName != null) tvBoardTitle.setText(boardName);

        audioPlayer = new AudioPlayer(this);

        // ---- Sentence strip wiring ----
        RecyclerView stripRv  = findViewById(R.id.sentence_strip);
        ImageButton  clearBtn = findViewById(R.id.btn_clear_strip);
        MaterialButton speakBtn = findViewById(R.id.btn_speak);
        TextView stripEmpty   = findViewById(R.id.tv_strip_empty);

        strip = new SentenceStrip(stripRv, audioPlayer, newSize -> {
            // Toggle the "tap an icon to start" placeholder when the strip empties
            boolean empty = (newSize == 0);
            stripEmpty.setVisibility(empty ? View.VISIBLE : View.GONE);
            stripRv.setVisibility(empty ? View.INVISIBLE : View.VISIBLE);
            clearBtn.setVisibility(empty ? View.INVISIBLE : View.VISIBLE);
            speakBtn.setEnabled(!empty);
            speakBtn.setAlpha(empty ? 0.4f : 1.0f);
        });

        clearBtn.setOnClickListener(v -> strip.clear());
        speakBtn.setOnClickListener(v -> strip.speakAll());

        // ---- Grid wiring ----
        RecyclerView recyclerView = findViewById(R.id.recycler_view_icons);

        iconAdapter = new IconAdapter(icon -> {
            // Tap = add to strip (which also plays the icon's audio immediately)
            strip.add(icon);
        });
        recyclerView.setAdapter(iconAdapter);

        viewModel = new ViewModelProvider(this).get(MainViewModel.class);

        if (boardId != null) {
            // Configure grid columns from the actual board metadata
            io.execute(() -> {
                Board board = AppDatabase.getDatabase(this).iconDao().getBoardById(boardId);
                final int cols = (board != null && board.cols > 0) ? board.cols : 3;
                runOnUiThread(() ->
                    recyclerView.setLayoutManager(new GridLayoutManager(this, cols)));
            });

            viewModel.getIconsForBoard(boardId).observe(this, icons -> {
                if (icons != null) {
                    iconAdapter.setIcons(icons);
                    // Pre-load all clips into SoundPool so the very first tap is instant
                    io.execute(() -> {
                        for (com.voicebridge.models.Icon ic : icons) {
                            audioPlayer.preload(ic.localAudioPath);
                        }
                    });
                }
            });
        } else {
            recyclerView.setLayoutManager(new GridLayoutManager(this, 3));
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) enterImmersive();
    }

    private void enterImmersive() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.statusBars()
                     | WindowInsets.Type.navigationBars());
                c.setSystemBarsBehavior(
                    WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            //noinspection deprecation
            getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
              | View.SYSTEM_UI_FLAG_FULLSCREEN
              | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
              | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
              | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
              | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        }
    }

    @Override
    protected void onDestroy() {
        if (audioPlayer != null) audioPlayer.release();
        io.shutdown();
        super.onDestroy();
    }
}