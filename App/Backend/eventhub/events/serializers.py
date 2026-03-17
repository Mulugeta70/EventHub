from rest_framework import serializers
from .models import Event, Ticket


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
        