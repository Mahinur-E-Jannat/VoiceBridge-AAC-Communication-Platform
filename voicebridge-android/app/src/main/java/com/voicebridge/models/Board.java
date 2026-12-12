package com.voicebridge.models;

import androidx.annotation.NonNull;
import androidx.room.ColumnInfo;
import androidx.room.Entity;
import androidx.room.Ignore;
import androidx.room.PrimaryKey;

import com.google.gson.annotations.SerializedName;

import java.util.List;

@Entity(tableName = "boards")
public class Board {

    @PrimaryKey
    @NonNull
    @ColumnInfo(name = "id")
    public String id = "";

    @SerializedName("name")
    @ColumnInfo(name = "name")
    public String name;

    @SerializedName("child")
    @ColumnInfo(name = "childId")
    public String childId;

    @SerializedName("rows")
    @ColumnInfo(name = "rows")
    public int rows = 4;

    @SerializedName("cols")
    @ColumnInfo(name = "cols")
    public int cols = 4;

    @SerializedName("background_color")
    @ColumnInfo(name = "backgroundColor")
    public String backgroundColor;

    @SerializedName("is_active")
    @ColumnInfo(name = "isActive")
    public boolean isActive = true;

    @SerializedName("updated_at")
    @ColumnInfo(name = "updatedAt")
    public String updatedAt;

    /**
     * The board's icons + their placement (row/col), as sent embedded by the
     * backend's BoardSerializer. We do NOT persist this column — Room ignores
     * it. The SyncManager reads this transient list and flattens it into the
     * `icons` table.
     */
    @Ignore
    @SerializedName("items")
    public List<BoardItem> items;

    /** Required by Room and Gson — do not remove. */
    public Board() {}
}
