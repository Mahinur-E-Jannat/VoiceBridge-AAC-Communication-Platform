package com.voicebridge.db;

import android.content.Context;
import androidx.room.Database;
import androidx.room.Room;
import androidx.room.RoomDatabase;
import androidx.room.migration.Migration;
import androidx.sqlite.db.SupportSQLiteDatabase;

import com.voicebridge.models.Board;
import com.voicebridge.models.Icon;

@Database(entities = {Board.class, Icon.class}, version = 2, exportSchema = false)
public abstract class AppDatabase extends RoomDatabase {
    public abstract IconDao iconDao();

    private static volatile AppDatabase INSTANCE;

    /** Migration from v1 (old schema) → v2 (new schema with category, row, col, etc.) */
    static final Migration MIGRATION_1_2 = new Migration(1, 2) {
        @Override
        public void migrate(SupportSQLiteDatabase db) {
            // Recreate icons table with the full new schema
            db.execSQL("DROP TABLE IF EXISTS icons");
            db.execSQL("CREATE TABLE IF NOT EXISTS icons (" +
                "id TEXT NOT NULL PRIMARY KEY," +
                "boardId TEXT," +
                "label TEXT," +
                "category TEXT," +
                "ttsText TEXT," +
                "localImagePath TEXT," +
                "localAudioPath TEXT," +
                "remoteImageUrl TEXT," +
                "remoteAudioUrl TEXT," +
                "row INTEGER NOT NULL DEFAULT 0," +
                "col INTEGER NOT NULL DEFAULT 0," +
                "isActive INTEGER NOT NULL DEFAULT 1," +
                "updatedAt TEXT," +
                "FOREIGN KEY(boardId) REFERENCES boards(id) ON DELETE CASCADE)");

            // Recreate boards table with extended schema
            db.execSQL("DROP TABLE IF EXISTS boards");
            db.execSQL("CREATE TABLE IF NOT EXISTS boards (" +
                "id TEXT NOT NULL PRIMARY KEY," +
                "name TEXT," +
                "childId TEXT," +
                "rows INTEGER NOT NULL DEFAULT 4," +
                "cols INTEGER NOT NULL DEFAULT 4," +
                "backgroundColor TEXT," +
                "isActive INTEGER NOT NULL DEFAULT 1," +
                "updatedAt TEXT)");
        }
    };

    public static AppDatabase getDatabase(final Context context) {
        if (INSTANCE == null) {
            synchronized (AppDatabase.class) {
                if (INSTANCE == null) {
                    INSTANCE = Room.databaseBuilder(
                            context.getApplicationContext(),
                            AppDatabase.class,
                            "voicebridge_database")
                            .addMigrations(MIGRATION_1_2)
                            .build();
                }
            }
        }
        return INSTANCE;
    }
}
