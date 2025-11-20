import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  UsersIcon,
  MapPinIcon,
  CalendarIcon,
  DollarSignIcon,
  HotelIcon,
  PlaneIcon,
  HeartIcon,
} from 'lucide-react';

export const TravelRequirements = ({ requirements }) => {
  if (!requirements) return null;

  const { traveler, trip, preferences, budget, hotel_prefs } = requirements;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPinIcon className="size-5" />
          Travel Requirements
        </CardTitle>
        <CardDescription>
          Complete travel planning details gathered
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Travelers */}
        {traveler && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <UsersIcon className="size-4" />
              Travelers
            </div>
            <div className="flex gap-2 ml-6">
              {traveler.adults > 0 && (
                <Badge variant="secondary">{traveler.adults} Adult{traveler.adults > 1 ? 's' : ''}</Badge>
              )}
              {traveler.children > 0 && (
                <Badge variant="secondary">{traveler.children} Child{traveler.children > 1 ? 'ren' : ''}</Badge>
              )}
            </div>
          </div>
        )}

        <Separator />

        {/* Trip Details */}
        {trip && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <PlaneIcon className="size-4" />
              Trip Details
            </div>
            <div className="grid grid-cols-2 gap-3 ml-6 text-sm">
              <div>
                <span className="text-muted-foreground">From:</span>
                <p className="font-medium">{trip.origin?.city} ({trip.origin?.airport_iata})</p>
              </div>
              <div>
                <span className="text-muted-foreground">To:</span>
                <p className="font-medium">{trip.destination?.city} ({trip.destination?.airport_iata})</p>
              </div>
              <div>
                <span className="text-muted-foreground">Departure:</span>
                <p className="font-medium">{trip.departure_date}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Return:</span>
                <p className="font-medium">{trip.return_date}</p>
              </div>
              {trip.trip_type && (
                <div className="col-span-2">
                  <span className="text-muted-foreground">Type:</span>
                  <Badge variant="outline" className="ml-2">
                    {trip.trip_type}
                  </Badge>
                </div>
              )}
            </div>
          </div>
        )}

        <Separator />

        {/* Preferences */}
        {preferences && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <HeartIcon className="size-4" />
              Preferences
            </div>
            <div className="space-y-2 ml-6">
              {preferences.cabin_class && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Cabin Class:</span>
                  <Badge variant="secondary" className="ml-2">
                    {preferences.cabin_class}
                  </Badge>
                </div>
              )}
              {preferences.interests && preferences.interests.length > 0 && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Interests:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {preferences.interests.map((interest, i) => (
                      <Badge key={i} variant="outline">
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {preferences.max_layovers !== undefined && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Max Layovers:</span>
                  <span className="ml-2 font-medium">{preferences.max_layovers}</span>
                </div>
              )}
            </div>
          </div>
        )}

        <Separator />

        {/* Budget */}
        {budget && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <DollarSignIcon className="size-4" />
              Budget
            </div>
            <div className="grid grid-cols-3 gap-3 ml-6 text-sm">
              {budget.total && (
                <div>
                  <span className="text-muted-foreground">Total:</span>
                  <p className="font-medium text-lg">${budget.total}</p>
                </div>
              )}
              {budget.flights && (
                <div>
                  <span className="text-muted-foreground">Flights:</span>
                  <p className="font-medium">${budget.flights}</p>
                </div>
              )}
              {budget.hotels && (
                <div>
                  <span className="text-muted-foreground">Hotels:</span>
                  <p className="font-medium">${budget.hotels}</p>
                </div>
              )}
            </div>
          </div>
        )}

        <Separator />

        {/* Hotel Preferences */}
        {hotel_prefs && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <HotelIcon className="size-4" />
              Hotel Preferences
            </div>
            <div className="space-y-2 ml-6 text-sm">
              {hotel_prefs.star_rating && (
                <div>
                  <span className="text-muted-foreground">Star Rating:</span>
                  <Badge variant="secondary" className="ml-2">
                    {hotel_prefs.star_rating} Star{hotel_prefs.star_rating > 1 ? 's' : ''}
                  </Badge>
                </div>
              )}
              {hotel_prefs.preferred_area && (
                <div>
                  <span className="text-muted-foreground">Preferred Area:</span>
                  <span className="ml-2 font-medium">{hotel_prefs.preferred_area}</span>
                </div>
              )}
              {hotel_prefs.room_type && (
                <div>
                  <span className="text-muted-foreground">Room Type:</span>
                  <Badge variant="outline" className="ml-2">
                    {hotel_prefs.room_type}
                  </Badge>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
