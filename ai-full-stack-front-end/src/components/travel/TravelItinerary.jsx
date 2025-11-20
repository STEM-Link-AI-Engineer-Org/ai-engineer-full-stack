import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  CalendarIcon,
  MapPinIcon,
  ActivityIcon,
  ClockIcon,
} from 'lucide-react';

const ActivityTypeIcon = ({ type }) => {
  const iconClass = "size-4";

  // Map activity types to appropriate colors
  const typeColors = {
    culture: 'text-purple-600',
    scenic: 'text-green-600',
    food: 'text-orange-600',
    shopping: 'text-pink-600',
    adventure: 'text-red-600',
    relaxation: 'text-blue-600',
  };

  return (
    <ActivityIcon className={`${iconClass} ${typeColors[type?.toLowerCase()] || 'text-gray-600'}`} />
  );
};

const DayCard = ({ day, index }) => {
  return (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
            {index + 1}
          </div>
          <div>
            <p className="font-medium">{day.city}</p>
            <p className="text-sm text-muted-foreground">{day.date}</p>
          </div>
        </div>
        <MapPinIcon className="size-5 text-muted-foreground" />
      </div>

      <Separator />

      {/* Activities */}
      {day.activities && day.activities.length > 0 && (
        <div className="space-y-2">
          {day.activities.map((activity, actIndex) => (
            <div
              key={actIndex}
              className="flex items-start gap-3 p-3 rounded-md bg-muted/50 hover:bg-muted/70 transition-colors"
            >
              <ActivityTypeIcon type={activity.type} />
              <div className="flex-1 space-y-1">
                <p className="font-medium text-sm">{activity.name}</p>
                {activity.type && (
                  <Badge variant="outline" className="text-xs">
                    {activity.type}
                  </Badge>
                )}
                {activity.description && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {activity.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const TravelItinerary = ({ itinerary }) => {
  if (!itinerary || !itinerary.days || itinerary.days.length === 0) {
    return null;
  }

  const totalDays = itinerary.days.length;
  const cities = [...new Set(itinerary.days.map(d => d.city))];
  const totalActivities = itinerary.days.reduce((sum, day) => sum + (day.activities?.length || 0), 0);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarIcon className="size-5" />
          Travel Itinerary
        </CardTitle>
        <CardDescription className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <ClockIcon className="size-4" />
            {totalDays} day{totalDays > 1 ? 's' : ''}
          </span>
          <span className="flex items-center gap-1">
            <MapPinIcon className="size-4" />
            {cities.join(', ')}
          </span>
          <span className="flex items-center gap-1">
            <ActivityIcon className="size-4" />
            {totalActivities} activities
          </span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {itinerary.days.map((day, index) => (
            <DayCard key={index} day={day} index={index} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
