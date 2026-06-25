import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { LucideIcon } from "lucide-react";

interface QuickStatProps {
  title: string;
  value: string;
  change: string;
  icon: LucideIcon;
  color: string;
  bg: string;
}

export function QuickStat({ title, value, change, icon: Icon, color, bg }: QuickStatProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className={`w-12 h-12 rounded-lg ${bg} flex items-center justify-center`}>
            <Icon className={`w-6 h-6 ${color}`} />
          </div>
          <Badge variant="secondary" className="bg-green-100 text-green-700">
            {change}
          </Badge>
        </div>
        <h3 className="text-2xl font-bold mb-1">{value}</h3>
        <p className="text-sm text-gray-600">{title}</p>
      </CardContent>
    </Card>
  );
}
