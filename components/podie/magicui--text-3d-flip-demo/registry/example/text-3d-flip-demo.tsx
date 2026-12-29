import Text3DFlip from "@/components/podie/magicui--text-3d-flip-demo/components/ui/text-3d-flip"

export default function Text3DFlipDemo() {
  return (
    <Text3DFlip
      className="bg-oklch(1 0 0) font-serif text-2xl sm:text-5xl md:text-[56px] dark:bg-oklch(0.145 0 0)"
      textClassName="bg-oklch(1 0 0) text-oklch(0.145 0 0) dark:bg-oklch(0.145 0 0) dark:text-oklch(0.985 0 0)"
      flipTextClassName="bg-oklch(1 0 0) text-oklch(0.145 0 0) dark:bg-oklch(0.145 0 0) dark:text-oklch(0.985 0 0)"
      rotateDirection="top"
      staggerDuration={0.03}
      staggerFrom="first"
      transition={{ type: "spring", damping: 25, stiffness: 160 }}
    >
      Stay hungry, stay foolish
    </Text3DFlip>
  )
}
