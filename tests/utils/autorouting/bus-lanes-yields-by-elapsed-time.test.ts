import { expect, spyOn, test } from "bun:test"
import { BusLanesPipelineSolver } from "@tscircuit/bus-lanes-solver"
import { BusLanesAutorouter } from "lib/utils/autorouting/BusLanesAutorouter"

test("bus lanes reports progress after 50 ms of slow solver steps", async () => {
  let clockMs = 0
  const now = spyOn(performance, "now").mockImplementation(() => clockMs)
  const step = spyOn(
    BusLanesPipelineSolver.prototype,
    "step",
  ).mockImplementation(() => {
    clockMs += 20
  })

  try {
    const autorouter = new BusLanesAutorouter({
      layerCount: 2,
      minTraceWidth: 0.15,
      obstacles: [],
      connections: [],
      bounds: { minX: -1, maxX: 1, minY: -1, maxY: 1 },
    })
    await new Promise<void>((resolve, reject) => {
      autorouter.on("progress", () => {
        autorouter.stop()
        resolve()
      })
      autorouter.on("error", (event) => reject(event.error))
      autorouter.start()
    })

    // Steps end at 20, 40 and 60 ms; the third one crosses the 50 ms limit.
    expect(step).toHaveBeenCalledTimes(3)
  } finally {
    step.mockRestore()
    now.mockRestore()
  }
})
