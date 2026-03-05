"use client";

import { useState } from "react";
import { Pencil, Trash2, Lock } from "lucide-react";
import { format } from "date-fns";
import type { Schedule } from "@/lib/types";

interface ScheduleCardProps {
  schedule: Schedule;
  categoryStyle: string;
  onEdit: () => void;
  onDelete: () => void;
  compact?: boolean;
}

export function ScheduleCard({
  schedule,
  categoryStyle,
  onEdit,
  onDelete,
  compact = false,
}: ScheduleCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const timeStr = `${format(new Date(schedule.startTime), "HH:mm")} – ${format(new Date(schedule.endTime), "HH:mm")}`;

  return (
    <div
      className={`h-full rounded-lg border ${categoryStyle} transition-all hover:opacity-95`}
      onMouseEnter={() => setShowMenu(true)}
      onMouseLeave={() => setShowMenu(false)}
    >
      <div className="h-full p-2 flex flex-col overflow-hidden">
        <div className="flex items-start justify-between gap-1 min-w-0">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              {schedule.isFixed && (
                <Lock className="w-3.5 h-3.5 flex-shrink-0 opacity-80" />
              )}
              <span
                className={`font-medium truncate ${
                  compact ? "text-xs" : "text-sm"
                }`}
              >
                {schedule.title}
              </span>
            </div>
            {!compact && (
              <p className="text-xs opacity-80 mt-0.5 font-mono">{timeStr}</p>
            )}
            {compact && (
              <p className="text-[10px] opacity-80 font-mono truncate">{timeStr}</p>
            )}
          </div>

          {showMenu && !schedule.isFixed && (
            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit();
                }}
                className="p-1.5 rounded-md hover:bg-black/10 transition-colors"
                title="Edit"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                className="p-1.5 rounded-md hover:bg-red-500/20 text-red-400 transition-colors"
                title="Hapus"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {showMenu && schedule.isFixed && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="p-1.5 rounded-md hover:bg-black/10 transition-colors flex-shrink-0"
              title="Edit"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {schedule.aiReasoning && !compact && (
          <p className="text-[10px] opacity-70 mt-1 line-clamp-2 italic">
            {schedule.aiReasoning}
          </p>
        )}
      </div>
    </div>
  );
}
