import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
dayjs.extend(utc);
dayjs.extend(timezone);
export function generate30MinRangeSlots(start, end, ownerTZ) {
    const ranges = [];
    const fixedDate = dayjs().format("YYYY-MM-DD");
    let current = dayjs.tz(`${fixedDate} ${start}`, "YYYY-MM-DD hh:mm A", ownerTZ);
    let endTime = dayjs.tz(`${fixedDate} ${end}`, "YYYY-MM-DD hh:mm A", ownerTZ);
    while (current < endTime) {
        const next = current.add(30, "minute");
        if (next > endTime)
            break;
        ranges.push(`${current.format("hh:mm A")} - ${next.format("hh:mm A")}`);
        current = next;
    }
    return ranges;
}
//# sourceMappingURL=slots.js.map