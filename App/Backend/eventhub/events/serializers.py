from rest_framework import serializers
from .models import Event, Ticket, Location


class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = (
            "event_id",
            "title",
            "description",
            "datetime",
            "location",
            "capacity",
            "organizer",
            "created_at",
        )
        read_only_fields = ("event_id", "organizer", "created_at")

    def validate_capacity(self, value):
        if value < 1:
            raise serializers.ValidationError("Capacity must be at least 1.")
        return value

    def create(self, validated_data):
        request = self.context["request"]
        return Event.objects.create(organizer=request.user, **validated_data)
    
    def update(self, instance, validated_data):
        if "location" in validated_data:
            location_data = validated_data.pop("location")

            if location_data is None:
                instance.location = None
            else:
                location, _ = Location.objects.get_or_create(
                    title=location_data.get("title", ""),
                    city=location_data.get("city", ""),
                    state=location_data.get("state", ""),
                    defaults={
                        "address": location_data.get("address", ""),
                        "zipcode": location_data.get("country", ""),
                    },
                )
                instance.location = location

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()
        return instance
    
    # Overridden update should not be required
    # No Event update should require custom logic
    # It can be overriden here if needed

class TicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = (
            "user",
            "event",
            "ticket_id",
            "created_at"
        )
        read_only_fields = ("ticket_id", "created_at")
        
class LocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Location
        fields = ["id", "title", "address", "city", "state", "zipcode"]