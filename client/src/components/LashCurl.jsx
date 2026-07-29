import { motion } from "framer-motion";

export default function LashCurl({ className = "", delay = 0 }) {
  return (
    <svg
      viewBox="0 0 200 60"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <motion.path
        d="M4 50 C 50 10, 120 10, 196 42"
        stroke="#B08D57"
        strokeWidth="2.5"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.1, delay, ease: "easeInOut" }}
      />
    </svg>
  );
}