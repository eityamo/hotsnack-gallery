"use client";

import type { Hotsnack } from "@/db/schema";
import HotsnackDetail from "./HotsnackDetail";
import Modal from "./Modal";

interface HotsnackDetailModalProps {
  hotsnack: Hotsnack;
  onChange: (hotsnack: Hotsnack) => void;
  onClose: () => void;
}

export default function HotsnackDetailModal({ hotsnack, onChange, onClose }: HotsnackDetailModalProps) {
  return (
    <Modal title="作品" onClose={onClose} className="max-w-4xl">
      <HotsnackDetail hotsnack={hotsnack} onChange={onChange} headingLevel="h3" />
    </Modal>
  );
}
