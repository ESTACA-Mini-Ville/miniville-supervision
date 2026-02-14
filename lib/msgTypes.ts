import type { FixedLengthArray } from "@/lib/types";

export interface BaseMessagePayload {
  robot_id: string;
}

export interface PoseMessage extends BaseMessagePayload {
  header: {
    frame_id: string;
    seq: number;
    stamp_nsecs: number;
    stamp_secs: number;
  };
  pose: {
    covariance: FixedLengthArray<number, 36>;
    pose: {
      position: {
        x: number;
        y: number;
        z: number;
      };
      orientation: {
        w: number;
        x: number;
        y: number;
        z: number;
      };
    };
  };
}

export interface DestinationMessage extends BaseMessagePayload {
  // id of the target point in the map dataset
  destination_id: number;
}

export enum TrafficLightState {
  A_GREEN = 1,
  A_ORANGE = 2,
  ALL_RED = 3,
  B_GREEN = 4,
  B_ORANGE = 5,
}

export interface ScheduleItem {
  state: number;
  start_time: number;
  duration: number;
}

export interface TrafficLightStatus {
  current_state: number;
  timestamp: number;
  schedule: ScheduleItem[];
}

export type MessagePayload =
  | PoseMessage
  | DestinationMessage
  | TrafficLightStatus;
