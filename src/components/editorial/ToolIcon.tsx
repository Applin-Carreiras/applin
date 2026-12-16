import {
  CalendarCheck2,
  Calculator,
  Clock,
  Coins,
  FileText,
  MessageSquare,
  Scale,
  Search,
  ShieldCheck,
  Wrench,
  type LucideProps,
} from "lucide-react";

interface ToolIconProps extends LucideProps {
  name: string;
}

export default function ToolIcon({ name, ...props }: ToolIconProps) {
  switch (name) {
    case "MessageSquare":
      return <MessageSquare {...props} />;
    case "FileText":
      return <FileText {...props} />;
    case "Calculator":
      return <Calculator {...props} />;
    case "CalendarCheck2":
      return <CalendarCheck2 {...props} />;
    case "Clock":
      return <Clock {...props} />;
    case "Scale":
      return <Scale {...props} />;
    case "Coins":
      return <Coins {...props} />;
    case "ShieldCheck":
      return <ShieldCheck {...props} />;
    case "Search":
      return <Search {...props} />;
    default:
      return <Wrench {...props} />;
  }
}
