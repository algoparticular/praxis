// The least time between two frames, in ms: a screen of 120 or 144 Hz (many Android phones) asks for twice the frames of
// one of 60, which nobody sees in what moves this slowly and the battery pays. One of 90 Hz keeps its own pace: half of it
// would be too few
export const FRAME_MIN = 10;
