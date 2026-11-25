import { MessageSquare, FileText, Calculator, Wrench, type LucideProps } from "lucide-react";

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
    default:
      return <Wrench {...props} />;
  }
}
