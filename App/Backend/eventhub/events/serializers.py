from rest_framework import serializers
from .models import Event, Ticket, Location, EventReport
from accounts.serializers import UserSerializer

class LocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Location
        fields = ["id", "title", "address", "city", "state", "zipcode"]
        read_only_fields = ("id",)

class EventSerializer(serializers.ModelSerializer):
    # ── Write-only: flat fields the frontend sends when creating/updating ──
    location_name = serializers.CharField(
        write_only=True, required=False, allow_blank=True, default=""
    )
    address = serializers.CharField(
        write_only=True, required=False, allow_blank=True, default=""
    )
    city = serializers.CharField(
        write_only=True, required=False, allow_blank=True, default=""
    )
    state = serializers.CharField(
        write_only=True, required=False, allow_blank=True, default=""
    )
    zipcode = serializers.CharField(
        write_only=True, required=False, allow_blank=True, default=""
    )
    # ── Read-only: nested location object returned in responses ──
    location_detail = LocationSerializer(source="location", read_only=True)
    remaining_capacity = serializers.SerializerMethodField()
    organizer_detail = UserSerializer(source="organizer", read_only=True)

    def get_remaining_capacity(self, obj):
        registered = Ticket.objects.filter(event=obj).count()
        return max(obj.capacity - registered, 0)

    class Meta:
        model = Event
        fields = (
            "event_id",
            "title",
            "description",
            "datetime",
            "capacity",
            "category",
            "organizer",
            "organizer_detail",
            "created_at",
            # write-only flat location fields
            "location_name",
            "address",
            "city",
            "state",
            "zipcode",
            # read-only nested location
            "location_detail",
            "remaining_capacity",
        )
        read_only_fields = ("event_id", "organizer", "created_at")

    # ---------- response mapping ----------
    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["id"] = data.pop("event_id")
        data["organizer_id"] = data.pop("organizer")
        return data

    # ---------- validation ----------
    def validate_capacity(self, value):
        if value < 1:
            raise serializers.ValidationError("Capacity must be at least 1.")
        return value

    # ---------- helpers ----------
    def _resolve_location(self, validated_data):
        location_name = validated_data.pop("location_name", "").strip()
        address = validated_data.pop("address", "").strip()
        city = validated_data.pop("city", "").strip()
        state = validated_data.pop("state", "").strip()
        zipcode = validated_data.pop("zipcode", "").strip()
        if not any([location_name, address, city, state, zipcode]):
            return None
        location, created = Location.objects.get_or_create(
            title=location_name,
            city=city,
            state=state,
            defaults={
                "address": address,
                "zipcode": zipcode,
            },
        )
        if not created:
            location.address = address
            location.zipcode = zipcode
            location.save()
        return location

    # ---------- create / update ----------
    def create(self, validated_data):
        request = self.context["request"]
        location = self._resolve_location(validated_data)
        return Event.objects.create(
            organizer=request.user,
            location=location,
            **validated_data,
        )

    def update(self, instance, validated_data):
        location_fields = ["location_name", "address", "city", "state", "zipcode"]
        if any(f in validated_data for f in location_fields):
            instance.location = self._resolve_location(validated_data)
        else:
            for f in location_fields:
                validated_data.pop(f, None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance

class TicketSerializer(serializers.ModelSerializer):
    event_detail = EventSerializer(source="event", read_only=True)

    class Meta:
        model = Ticket
        fields = ("user", "event", "event_detail", "ticket_id", "created_at")
        read_only_fields = ("ticket_id", "created_at")

class EventReportSerializer(serializers.ModelSerializer):
    event_title = serializers.CharField(source="event.title", read_only=True)
    reporter_email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = EventReport
        fields = [
            "report_id",
            "event",
            "event_title",
            "reporter_email",
            "reason",
            "details",
            "created_at",
        ]
        read_only_fields = ("report_id", "event", "event_title", "reporter_email", "created_at")