package domain

type NearestRoute struct {
	Route        Route      `json:"route"`
	ClosestPoint Coordinate `json:"closestPoint"`
} // @name [Domain]-NearestRoute
