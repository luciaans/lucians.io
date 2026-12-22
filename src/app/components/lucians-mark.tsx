import Monogram from "./monogram";
import { LiveOrb } from "./live-orb";
const day = ["#ffe4d8", "#fff3e9", "#f6d1cb"];
const night = ["#f6d8d6", "#ffeae3", "#e3c2cd"];
export default function LuciansMark({ isLight }: { isLight: boolean }) {
    return (
        <>
            <Monogram />
            <LiveOrb
                size="calc(var(--logo-width) * 0.93)"
                variant="webgl"
                theme={isLight ? "light" : "dark"}
                colors={isLight ? day : night}
                eyeColor="#635aa4"
            />
        </>
    );
}
