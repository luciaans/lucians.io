export const starPath = "M155 10C157 28 162 33 180 36C162 39 157 44 155 62C152 44 147 39 129 36C147 33 152 28 155 10Z";

export default function Monogram({
    width,
    height,
    fill = "currentColor",
}: {
    width?: number;
    height?: number;
    fill?: string;
}) {
    return (
        <svg width={width} height={height} viewBox="0 0 180 132" fill={fill} aria-hidden="true">
            <path d="M34 5 117 2C96 6 91 12 88 31L76 107Q58 110 35 118C46 110 50 102 52 87L60 32C62 15 57 10 34 5Z" />
            <path d="M1 131C30 113 76 113 113 111C144 109 162 99 179 68C164 115 160 131 127 127C76 122 37 113 1 131Z" />
            <path d={starPath} />
        </svg>
    );
}
